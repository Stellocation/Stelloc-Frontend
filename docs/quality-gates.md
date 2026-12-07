# Frontend quality gates

The CI workflow runs Node built-in tests, ESLint, Next.js build, a deterministic static-asset budget, and Chromium Playwright flows on desktop and mobile.

## Commands
- `npm ci`
- `npm run test:unit`
- `npm run lint`
- `npm run build`
- `npm run budget`
- `npm install --no-save @playwright/test && npx playwright install chromium && npm run test:e2e`

## Thresholds
- Static bundled JavaScript: <=650 KiB gzip across all files under `.next/static`. This guards build size, not per-page transfer.
- Static images: <=100 KiB under `.next/static`.
- E2E: all Chromium tests must pass on desktop and mobile; failures retain screenshots, video and traces. CI uses a production build and mocked Testnet API.
- Layout smoke test: no full-page horizontal overflow; screenshots are attached to reports. Pixel-diff snapshot baselines have **not** been established.
- LCP target <=2.5 s (p75) and CLS <=0.1. Measure these separately with Lighthouse or real-user monitoring before claiming they pass.
- Node `tests/*.test.mjs` verify source-level safeguards; real React DOM unit and integration coverage is **not yet implemented**.

## Testnet E2E
The browser routes backend API calls into deterministic mocked responses. No private keys, real credentials, wallet signing or real transfers are performed. Validate against a controlled backend before a release.
