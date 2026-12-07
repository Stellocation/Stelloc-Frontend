# Allocation lifecycle frontend (issues #22–#26)

The workspace header provides overview, allocations, creation, payment requests, approvals, records and team without a sidebar. Funding is available directly at `/funding` or at `/allocations/{id}/fund`; detail lives at `/allocations/{id}`. Owner wallet signing is required for creation and funding.

## Guided creation and signing

`app/allocation-form.tsx` saves unsigned draft fields under `stelloc:allocation-draft:v1` in localStorage. The steps collect purpose/ID, token/recipients, payment limit/approver/expiry, then review. The strict backend `create-allocation` transaction schema supports owner, approver, token, recipients, limit and expiry. The purpose and funding-source labels are **local-only** and not contract spending rules. The XDR requires explicit review before calling the wallet. A submitted transaction hash is not proof of settlement. Wallet keys and organisation codes are not persisted.

## Backend read integration and blockers

The backend currently exposes authenticated `GET /v1/audit/allocations/:allocationId` and `GET /v1/audit/payments/:paymentId` returning indexed events rather than current allocation state. The frontend tracks user-entered IDs and displays only verified backend events, not fabricated metrics.

Acceptance criteria still blocked:
- **#25:** a portfolio listing endpoint with protected totals, balance, allocation status, expiry, pending payments, exceptions and backend-backed purpose/funding source
- **#26:** a live allocation-detail endpoint with token, balance, allowlist, cap, approver, expiry and contract-enforced payment allow/block decision. Indexed approval/execution events currently require payment-ID lookups rather than direct allocation attribution
- **#23:** browser checks cover four required widths and route touch controls; full manual visual review for text wrapping and complex wallet dialogues is still advisable

Do **not** claim #25 or #26 is complete or use `Closes` before these APIs are implemented and tested.

## Verification

CI runs `npm ci`, local shortcut registry unit tests, ESLint, production Next.js build and headless Chromium smoke checks for 320, 375, 768 and 1280px on every task route. Run against Stellar Testnet with separate owner and approver wallets before production use. Mainnet is not supported.
