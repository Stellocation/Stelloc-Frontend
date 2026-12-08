# Frontend release-quality gate
A separate **Release gate / verify** GitHub Actions job runs typecheck, unit/privacy tests, ESLint, build, dependency scanning, Playwright route E2E, axe accessibility, deterministic mobile/desktop screenshot capture and local HTTP smoke. `release-evidence` artifacts are retained for 30 days, even on failures.

## Required maintainer actions
GitHub > Settings > Branches/Rulesets > main: require status check **Release gate / verify**, require up-to-date branches and reviewer approval, and restrict bypass. GitHub Actions cannot block merges until maintainers enforce branch protection. Configure Vercel production to deploy only approved main commits after required checks. This is a settings action, not something the pull request can change by itself.

## Evidence and boundaries
`release-evidence/manifest.json`, committed desktop/mobile visual baselines, screenshots, and CI logs identify each run. Playwright performs pixel comparison against the approved Linux baselines and attaches evidence on failure. The browser E2E uses a local Next.js server with deterministic Testnet wallet/backend doubles. The deployment smoke test verifies a built local Next.js server; use `DEPLOYMENT_URL=https://your-project.vercel.app npm run test:deployment` for a reviewed Vercel target. Automated checks complement, but do not replace, the documented operator Testnet validation or an independent Mainnet security review.
