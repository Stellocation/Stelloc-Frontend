# Connectivity and browser privacy

## Offline and slow networks
- Non-sensitive allocation/funding/payment form fields can be saved locally while typing and restored after reload. Never persist connection codes, signed transaction XDR, bearer tokens or wallet credentials.
- Signed submissions are deduplicated using the same request key for the same signed transaction payload. The backend **must** enforce idempotency for the `idempotency-key` header, because client-only locking cannot protect against multiple devices.
- Test offline drafts using DevTools > Network > Offline, refresh, reconnect and submit once. Verify an interrupted POST does not create a second on-chain operation.
- Budget: the essential application route should stay below **200 KiB compressed first-party JavaScript** and **100 KiB image bytes** (excluding wallet extension and external Stellar libraries). CI uses a conservative asset budget; inspect a production network waterfall for transfer sizes.
- Do not attempt signing or sending a transaction while offline.

## Privacy
- Do not send bearer tokens, connection codes, wallet addresses, XDR, transaction contents or private keys to analytics or client logs. No analytics service is installed by default. If one is added, use `redactForTelemetry` before event forwarding and require `analyticsAllowed()`.
- The connection code is held in React component memory only. Avoid including credentials in URL parameters.
- External links must use `rel="noopener noreferrer"` with `target="_blank"`.
- A CSP and supporting headers are configured in `next.config.ts`. CI validates the source configuration; **verify real response headers after deployment** using `curl -I https://your-deployment.example/`. Source checks do not establish deployed header correctness.
- Dependabot and npm audit run dependency checks. Review alerts before merging.

## Threat-model gaps
Browser-based storage is accessible to scripts on the same origin. Treat non-sensitive drafts as public on a shared machine; clear drafts after successful submission. Revisit server-side rate limits, auth, validation and replay protection with backend maintainers.
