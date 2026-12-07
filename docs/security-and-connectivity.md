# Connectivity and browser privacy

## Offline and slow networks
- Non-sensitive allocation/funding/payment form fields can be saved locally while typing and restored after reload. Never persist connection codes, signed transaction XDR, bearer tokens or wallet credentials.
- Signed submissions are deduplicated using the same request key for the same signed transaction payload. The backend **must** enforce idempotency for the `idempotency-key` header, because client-only locking cannot protect against multiple devices.
- Test offline drafts using DevTools > Network > Offline, refresh, reconnect and submit once. Verify an interrupted POST does not create a second on-chain operation.
- The enforced CI low-bandwidth ceiling is **256 KiB gzip for all first-party Next.js static JavaScript combined** and **100 KiB for static images**. Per-page transfer is smaller than this aggregate; check network waterfall and p75 Core Web Vitals after deployment.
- Do not attempt signing or sending a transaction while offline.

## Privacy
- Do not send bearer tokens, connection codes, wallet addresses, XDR, transaction contents or private keys to analytics or client logs. No analytics service is installed by default. If one is added, use `redactForTelemetry` before event forwarding and require `analyticsAllowed()`.
- The connection code is held in React component memory only. Avoid including credentials in URL parameters.
- External links must use `rel="noopener noreferrer"` with `target="_blank"`.
- A CSP and supporting headers are configured in `next.config.ts`. CI validates the source configuration; **verify real response headers after deployment** using `curl -I https://your-deployment.example/`. Production-build header assertions run in browser CI, and the separate `Verify deployed security headers` workflow checks public HTTPS headers on successful deployments or a manually supplied deployment URL. Production verification is only complete when that deployment workflow passes.
- Dependabot and npm audit run dependency checks. Review alerts before merging.

## Threat-model gaps
Browser-based storage is accessible to scripts on the same origin. Treat non-sensitive drafts as public on a shared machine; clear drafts after successful submission. Revisit server-side rate limits, auth, validation and replay protection with backend maintainers.
