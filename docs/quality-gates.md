# Frontend quality gates

The CI workflow runs Node built-in test checks, ESLint, Next.js build, a deterministic static-asset budget, and Chromium Playwright flows on desktop and mobile.

## Commands
- `npm ci`
- `npm run test:unit`
- `npm run lint`
- `npm run build`
- `npm run budget`
- `npm install --no-save @playwright/test && npx playwright install chromium && npm run test:e2e`

## Thresholds
- Static bundled JavaScript: <=650 KiB gzip across all files under `.next/static`. This is a conservative artifact-level guard, **not** a measurement of per-page transferred JS.
- Static image payload: <=100 KiB under `.next/static`.
- E2E: every browser test must pass on desktop and mobile; failures retain screenshots, video and traces.
- Browser layout smoke test: no full-page horizontal overflow. Fixed visual screenshots are attached to Playwright reports, but **pixel-diff snapshot baselines have not been established**.
- LCP target <=2.5 s at the 75th percentile and CLS <=0.1; collect these with real-user monitoring or a calibrated Lighthouse profile before claiming they pass. The build budget alone does not measure LCP or CLS.
- Node `tests/*.test.mjs` are source-level guard tests. They do **not** replace React component tests with a DOM renderer.

## Controlled Testnet E2E
The browser routes backend API calls into deterministic mocked responses. No private keys, real credentials, wallet signing or real transfers are performed. Before a release, confirm against a dedicated Testnet backend instance and non-funded test accounts.
