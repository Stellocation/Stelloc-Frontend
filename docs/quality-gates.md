# Frontend reliability, browser tests and quality gates

Run locally with Node 24: `npm ci`, `npm run test:coverage`, `npm run lint`, `npm run build && npm run budget`, then `npm install --no-save @playwright/test && npx playwright install chromium && npm run test:e2e`.

## Required CI gates
- Windows and Ubuntu: native Node unit tests, minimum **65% covered lines** of the selected critical local-state modules (`allocation-registry.ts`, `notification-store.ts`), lint, production build and asset-budget checks. Raise coverage as more modules receive tests.
- Static JavaScript aggregate <= **256 KiB gzip** and static image bytes <= **100 KiB**, enforced by `scripts/performance-budget.mjs`.
- Chromium desktop and mobile: simulated Testnet onboarding, wallet failures, allocation review, funding, approval, records and draft recovery.
- Production response-header check against the locally served build. A dedicated deployment-status or manually triggered security-headers workflow verifies real HTTPS response headers when a deployment URL is available.
- CI lab **LCP <=4,000ms**, **CLS <=0.1**. Production field target **p75 LCP <=2,500ms**, CLS <=0.1; lab performance does not certify field p75.
- Playwright visual PNG snapshots for overview, create-allocation and payments on mobile and desktop. Initial reference PNGs have been committed on this branch. All subsequent pushes and pull requests compare against these tracked baselines. Update them only intentionally with `npx playwright test e2e/visual.spec.ts --update-snapshots`, commit the changed PNGs and review their visual diffs.
- The shared Chromium job additionally enforces the axe WCAG, keyboard and privacy smoke audit. Browser failures retain screenshots and traces as CI artifacts.

`@playwright/test` is provisioned only in the browser-test job, not production dependencies. E2E files and Playwright configuration are excluded from the Next.js TypeScript build to avoid browser tooling type errors.

No live credentials, real Testnet funds or actual wallet signatures are used. Validate real backend contract integration and live deployed security headers separately.
