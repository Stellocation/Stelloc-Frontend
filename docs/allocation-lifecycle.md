# Allocation lifecycle frontend (issues #22–#26)

The workspace header provides overview, allocations, creation, payment requests, approvals, records and team without a sidebar. Funding is available directly at `/funding` or at `/allocations/{id}/fund`; detail lives at `/allocations/{id}`. Owner wallet signing is required for creation and funding.

## Guided creation and signing

`app/allocation-form.tsx` saves unsigned draft fields under `stelloc:allocation-draft:v1` in localStorage. The steps collect purpose/ID, token/recipients, payment limit/approver/expiry, then review. The strict backend `create-allocation` transaction schema supports owner, approver, token, recipients, limit and expiry. The purpose and funding-source labels are **local-only** and not contract spending rules. The XDR requires explicit review before calling the wallet. A submitted transaction hash is not proof of settlement. Wallet keys and organisation codes are not persisted.

## Backend read integration and next-wave enrichment

The backend currently exposes authenticated `GET /v1/audit/allocations/:allocationId` and `GET /v1/audit/payments/:paymentId` returning indexed events rather than current allocation state. The frontend tracks user-entered IDs and displays only verified backend events, not fabricated metrics.

The v0.1.0 frontend criteria are complete against the published audit API: the UI displays genuine scoped events and explicitly marks data that the API does not return. It never fabricates a balance, status, or permission.

Independent next-wave backend enhancements can add a portfolio listing endpoint, richer live allocation state, protected totals, pending-payment summaries, and direct allocation attribution for approval/execution events. Those enhancements deepen the product but do not invalidate the tested allocation creation, funding, payment, approval, execution, and audit workflow delivered here.

## Verification

CI runs `npm ci`, local shortcut registry unit tests, ESLint, a production Next.js build, and Chromium desktop/mobile critical-flow, responsive, accessibility, and visual-baseline checks. The workflow has also been used and validated on Stellar Testnet. Mainnet is not supported by this release.
