# Listing Optimization AI

A responsive SaaS marketing site plus an authenticated product-infographic studio.

## Customer creative studio

Authenticated customers can use `dashboard.html` to:

- upload one to three raw product photographs;
- select the strongest primary angle and turn it into a transparent, product-locked cutout;
- inspect and approve that cutout before paid background generation begins;
- enter verified product benefits and exact infographic copy;
- choose from eleven controlled concepts, including Feature, Lifestyle, A+ Hero, Comparison, Usage Guide, Problem / Solution, Detail Callouts, Performance Action, Feature Collage, and Marketplace Main;
- generate product-free 2K scenes through a server-only image API;
- create review-required color, size, or shape variants from an approved cutout;
- composite the non-generatively-redrawn product cutout, natural shadows, and exact typography in the browser; and
- review and download 2000px JPG creatives.

OpenAI and PhotoRoom keys are never sent to the browser. Firebase Admin requires a verified user and, unless explicitly disabled for setup, a paid custom-claim entitlement; Firestore enforces separate required per-user and global limits for cutout preparation, backgrounds, and variants. Background generation receives only the creative brief. The opt-in variant route requires a short-lived signed proof binding the prepared cutout to the authenticated user before it sends the approved cutout and sanitized color, size, or shape instruction to OpenAI. The chroma-backed edit then goes to PhotoRoom for isolation; because this is a generative edit, exact logo and label fidelity must be verified by the customer. Image bytes are returned without being permanently stored by this codebase.

See [`GENERATION_SETUP.md`](GENERATION_SETUP.md) before deploying the generator.

## Run locally

Use Node.js 22. Open `index.html` directly, or serve the folder with any static server:

```powershell
npx serve .
```

The public pages remain static. The customer generator requires the included Node serverless endpoint, so deploy the full project to Vercel and configure the environment variables in [`GENERATION_SETUP.md`](GENERATION_SETUP.md). A static-only host can display the site but cannot run generation.

## Image pipeline

The landing page (`index.html`, `landing.css`, `script.js`) draws its example creatives with CSS and inline SVG icons, so it needs no image downloads. `styles.css` still styles the dashboard and auth pages. The API/offline image generation workflow below remains available for producing local assets:

```powershell
# Works immediately without API keys
node scripts/generate-images.js --all --fallback

# Validate dimensions, format, alpha, and file size
node scripts/generate-images.js --validate
```

For live OpenAI or Replicate generation, run `npm install`, copy `.env.example` to `.env`, and add credentials locally. See [`scripts/README.md`](scripts/README.md) and [`IMAGES.md`](IMAGES.md).

## Included

- Complete marketing landing page with a white and blue design system
- Responsive desktop, tablet, and mobile layouts
- Interactive variant studio, animated stat counters, monthly/yearly pricing toggle, product tour, and mobile menu
- Custom local logo, inline SVG icon set, and CSS-rendered example creatives
- Six customer video testimonials linked to YouTube, with local thumbnails in `images/testimonials/video-*.jpg`
- Fifteen-marketplace list and a grouped 15-question accessible FAQ accordion
- Idempotent image CLI with dry run, single-ID generation, retries, resume, validation, and offline fallback
- Accessible landmarks, labels, reduced-motion handling, and semantic content
