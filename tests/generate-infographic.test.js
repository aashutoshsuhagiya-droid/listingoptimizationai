'use strict';

const assert = require('assert');
const path = require('path');

const root = path.resolve(__dirname, '..');
const firebasePath = require.resolve(path.join(root, 'api/_lib/firebase-admin.js'));
const openAiPath = require.resolve('openai');
const handlerPath = require.resolve(path.join(root, 'api/generate-infographic.js'));

const { ApiError } = require(firebasePath);

const calls = { generate: [], reserve: [] };
let nextProviderResult = null;

function installMock(modulePath, exports) {
  require.cache[modulePath] = {
    id: modulePath,
    filename: modulePath,
    loaded: true,
    exports
  };
}

function openAIError(status, fields = {}) {
  const error = new Error(fields.message || `${status} provider error`);
  error.name = fields.name || 'APIError';
  error.status = status;
  error.code = fields.code;
  error.param = fields.param;
  error.type = fields.type;
  return error;
}

class OpenAIMock {
  constructor() {
    this.images = {
      generate: async (payload) => {
        calls.generate.push(payload);
        if (nextProviderResult instanceof Error) throw nextProviderResult;
        return nextProviderResult;
      }
    };
  }
}

installMock(firebasePath, {
  ApiError,
  reserveGeneration: async (uid) => calls.reserve.push(uid),
  verifyFirebaseUser: async () => ({ uid: 'user-123' })
});
installMock(openAiPath, OpenAIMock);
delete require.cache[handlerPath];

const generateInfographic = require(handlerPath);

function request(body = {}) {
  return {
    method: 'POST',
    headers: {
      authorization: 'Bearer test-token',
      'content-type': 'application/json'
    },
    body: {
      template: 'feature-spotlight',
      visualStyle: 'premium',
      canvasFormat: 'landscape',
      productName: 'Steel Bottle',
      category: 'Kitchen',
      benefits: ['Leakproof lid'],
      ...body
    }
  };
}

function response() {
  return {
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(status) { this.statusCode = status; return this; },
    json(body) { this.body = body; return this; }
  };
}

async function run(providerResult, body) {
  nextProviderResult = providerResult;
  const logs = [];
  const original = console.error;
  console.error = (...entry) => logs.push(entry);
  const result = response();
  try {
    await generateInfographic(request(body), result);
  } finally {
    console.error = original;
  }
  return { result, log: logs[0]?.[1] };
}

(async () => {
  process.env.OPENAI_API_KEY = 'test-key';
  delete process.env.OPENAI_IMAGE_MODEL;

  const success = await run({ data: [{ b64_json: Buffer.from('background').toString('base64') }] });
  assert.strictEqual(success.result.statusCode, 200);
  assert.strictEqual(success.result.body.template, 'feature-spotlight');
  assert.strictEqual(calls.generate[0].size, '2048x1360');

  // A server-controlled parameter rejected by the provider is a deployment
  // problem: the customer must not be told to fix their brief.
  const badSize = await run(openAIError(400, {
    code: 'invalid_value',
    param: 'size',
    message: "400 Invalid value: '2048x1360'."
  }));
  assert.strictEqual(badSize.result.statusCode, 503);
  assert.strictEqual(badSize.result.body.code, 'PROVIDER_CONFIGURATION_ERROR');
  assert.strictEqual(badSize.log.cause.param, 'size');
  assert.match(badSize.log.cause.message, /Invalid value: '2048x1360'/, 'The provider reason must reach server logs.');
  assert.doesNotMatch(JSON.stringify(badSize.result.body), /2048x1360/, 'Provider details must stay out of the client response.');

  for (const [status, code] of [[401, 'invalid_api_key'], [403, undefined], [404, 'model_not_found'], [429, 'insufficient_quota']]) {
    const outcome = await run(openAIError(status, { code }));
    assert.strictEqual(outcome.result.body.code, 'PROVIDER_CONFIGURATION_ERROR', `${status} ${code} is a configuration error.`);
    assert.strictEqual(outcome.log.cause.status, status);
  }

  // OpenAI reports an empty prepaid balance as a 429. It must not be shown to
  // customers as a transient "busy" error that a retry would fix.
  const noCredits = await run(openAIError(429, {
    code: 'credit_balance_exhausted',
    type: 'insufficient_quota',
    message: '429 You have no credits remaining.'
  }));
  assert.strictEqual(noCredits.result.statusCode, 503);
  assert.strictEqual(noCredits.result.body.code, 'PROVIDER_CONFIGURATION_ERROR');
  assert.strictEqual(noCredits.log.cause.code, 'credit_balance_exhausted');

  const busy = await run(openAIError(429, { code: 'rate_limit_exceeded', type: 'requests' }));
  assert.strictEqual(busy.result.statusCode, 429);
  assert.strictEqual(busy.result.body.code, 'PROVIDER_RATE_LIMITED');

  const moderated = await run(openAIError(400, { code: 'moderation_blocked' }));
  assert.strictEqual(moderated.result.statusCode, 400);
  assert.strictEqual(moderated.result.body.code, 'GENERATION_REJECTED');
  assert.strictEqual(moderated.log.cause.code, 'moderation_blocked');

  const timeout = await run(openAIError(undefined, { name: 'APIConnectionTimeoutError' }));
  assert.strictEqual(timeout.result.statusCode, 504);

  const empty = await run({ data: [] });
  assert.strictEqual(empty.result.body.code, 'GENERATION_FAILED');
  assert.match(empty.log.cause.message, /no background payload/);

  const reservationsBeforeInvalidBrief = calls.reserve.length;
  const invalidBrief = await run(null, { template: 'unknown' });
  assert.strictEqual(invalidBrief.result.statusCode, 400);
  assert.strictEqual(invalidBrief.result.body.code, 'INVALID_BRIEF');
  assert.strictEqual(calls.reserve.length, reservationsBeforeInvalidBrief, 'Invalid briefs must not consume quota.');

  console.log('Background endpoint contract tests passed.');
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
