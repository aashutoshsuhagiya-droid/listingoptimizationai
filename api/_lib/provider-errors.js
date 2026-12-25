'use strict';

const MAX_LOGGED_MESSAGE_LENGTH = 500;

// Request parameters chosen by the server, never by the customer. A provider
// rejecting one of these is a deployment problem, not a problem with the brief.
const SERVER_CONTROLLED_PARAMETERS = new Set([
  'model',
  'size',
  'quality',
  'output_format',
  'output_compression',
  'n',
  'response_format'
]);

const CONFIGURATION_ERROR_CODES = new Set([
  'billing_hard_limit_reached',
  'credit_balance_exhausted',
  'insufficient_quota',
  'invalid_api_key',
  'model_not_found'
]);

// An empty prepaid balance arrives as a 429, but with the error type
// insufficient_quota; retrying cannot help until the account is topped up.
const CONFIGURATION_ERROR_TYPES = new Set(['insufficient_quota']);

function isOpenAIConfigurationError(error) {
  if (!error || typeof error !== 'object') return false;
  if ([401, 403, 404].includes(error.status)) return true;
  if (CONFIGURATION_ERROR_CODES.has(error.code)) return true;
  if (CONFIGURATION_ERROR_TYPES.has(error.type)) return true;
  return error.status === 400 && SERVER_CONTROLLED_PARAMETERS.has(error.param);
}

function truncate(value) {
  if (value === undefined || value === null) return undefined;
  const text = String(value);
  return text.length > MAX_LOGGED_MESSAGE_LENGTH
    ? `${text.slice(0, MAX_LOGGED_MESSAGE_LENGTH)}…`
    : text;
}

function describeCause(cause) {
  if (!cause || typeof cause !== 'object') return undefined;
  return {
    name: cause.name,
    status: cause.status,
    code: cause.code,
    type: cause.type,
    param: cause.param,
    message: truncate(cause.message)
  };
}

// Builds the server log entry for a failed request. The customer only sees the
// safe ApiError message; operators also need the underlying provider failure.
function errorLogEntry(requestId, safeError, error) {
  return {
    requestId,
    code: safeError.code,
    status: safeError.status,
    message: truncate(error?.message),
    cause: describeCause(error?.cause)
  };
}

module.exports = {
  errorLogEntry,
  isOpenAIConfigurationError
};
