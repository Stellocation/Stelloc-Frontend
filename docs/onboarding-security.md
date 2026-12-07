# Organisation connections: security boundaries (#32)

This frontend currently calls `POST /v1/organization/members` followed by `POST /v1/organization/roles`. These are administrator operations; the backend does **not** expose a verified self-service invitation redemption contract here. This UI must not claim self-service joining or successful permission assignment until both server calls return success.

## Implemented protections

- Codes use password inputs with autocomplete disabled and stay exclusively in ephemeral React state while the request is active.
- Codes are passed in an `Authorization` request header. They are never placed in a URL, log message, localStorage, sessionStorage or cookies.
- The input is cleared after either success or failure, and API requests disable caching and Referrer forwarding.
- Error messages intentionally do not echo backend error bodies, names, organisation membership, or whether an organisation exists.
- The partial-write case is identified: member creation may succeed while role assignment fails. Users are instructed to ask an administrator to verify access rather than retrying blindly.
- Network and privacy limitations are documented; TLS and properly scoped, expiring tokens are backend responsibilities.

## Required backend work for true invitation-based self-join

An invitation endpoint must atomically validate hashed single-use codes with expiration, rate limiting, organisation-scoped authorisation, and a transaction that assigns membership and role together. It must return a receipt that proves the caller was joined, with uniform errors for invalid/expired/unknown memberships. Administrator code revocation and audit logs are required. Until that API exists, the frontend deliberately exposes only the administrator-managed add-member workflow.

## QA checklist

- Inspect browser storage and URL before/after successful and failed requests: no token persists.
- Simulate HTTP 401, 403, 404 and 500: no response body or membership detail appears.
- Simulate member 201 and role 500: warn of partial write, and do not report success.
- Simulate member 201 and role 201: success appears, and the code field empties.
- Check that a backend-issued expired code is rejected by the backend. Frontend cannot validate server-side expiration without exposing invitation metadata.
