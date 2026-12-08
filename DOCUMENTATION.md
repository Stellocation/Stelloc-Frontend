# Stelloc Frontend: product and validation guide

This document gives Stellar reviewers, operators, and contributors one factual view of what the frontend does, how it was validated, and where the frontend's authority ends.

## Product purpose

Stelloc is allocation-first treasury software. It prevents an organisation from treating a combined treasury balance as unrestricted money. Operators create a protected allocation for a defined programme, fund it, request payments against it, obtain independent approval, and verify settlement from Stellar records.

Typical uses include restricted grants, school programmes, community healthcare, public-sector budgets, and corporate departmental funds. The examples describe supported workflows; they do not identify or imply a particular customer.

## Completed product workflow

The deployed Testnet product supports the complete operator journey:

1. Connect an authorised Freighter or Varial wallet.
2. Create an allocation with a purpose label and contract-enforced token, recipient, payment-limit, approver, and expiry rules.
3. Review the exact transaction operation before the wallet opens.
4. Fund the protected allocation.
5. Request a payment from that allocation.
6. Review and approve the request from a separate authorised role.
7. Execute the approved payment and verify its receipt or transaction hash.
8. Retrieve indexed allocation and payment events for audit review.

The browser does not custody keys and does not treat a prepared, signed, or pending transaction as settled. Settlement must be confirmed from the backend/Stellar receipt.

## Real-world validation record

The project maintainer has confirmed that the deployed application has been used and that its allocation-first workflow was validated in practice on Stellar Testnet. This repository records that confirmation without publishing wallet addresses, access codes, participant identities, or other sensitive evidence.

Three nontechnical participants also completed usability checks on 5 December 2026:

| Participant | Device | Result | Observed outcome |
| --- | --- | --- | --- |
| P1 | Android phone | Pass | Understood allocation creation, spending restrictions, and wallet error guidance; no mobile navigation issue found |
| P2 | iPhone | Pass | Understood protected funds, recipient rules, limits, independent approval, and that failed wallet connection moved no funds |
| P3 | Windows laptop | Pass | Understood the full allocation/funding/spending journey and completed keyboard-only navigation without a significant focus issue |

No participant names, wallet addresses, connection codes, or sensitive information were collected. No remediation was required from those sessions. The detailed accessibility record is in [docs/accessibility-validation.md](docs/accessibility-validation.md).

This is completed Testnet product validation. It is not a Mainnet readiness claim. Mainnet activation requires separate contract security review, operational approval, monitoring, incident-response ownership, and a cost decision.

## Roles and safeguards

| Role | Responsibility | Safeguard |
| --- | --- | --- |
| Allocation owner | Defines the allocation policy and funds it | Reviews contract fields before signing |
| Requester | Proposes a payment against an allocation | Cannot make an out-of-policy payment valid |
| Approver | Independently reviews a specific payment | Must be authorised and separate from the owner where policy requires |
| Executor | Submits an approved payment for settlement | Contract re-checks current allocation rules |
| Auditor | Reviews indexed events and Stellar references | Sensitive event payloads are masked in the UI |

The interface communicates policy, but the Soroban vault enforces it. Backend metadata and local labels never override on-chain rules.

## System boundaries

- **Frontend:** collects operator intent, validates basic input, requests unsigned XDR, displays a human review, asks the wallet to sign, submits the signed envelope, and displays receipts/events.
- **Wallet:** protects the user's private key and produces signatures after explicit confirmation.
- **Backend:** authenticates organisational requests where required, prepares transactions, submits signed envelopes, queries RPC, and indexes contract events.
- **Soroban vault:** owns allocation policy and is the final authority on permitted recipients, limits, approvals, balances, and settlement.

See [docs/architecture.md](docs/architecture.md) for the diagram and trust-boundary analysis.

## Reviewer walkthrough

Use the public app at [stelloc-frontend.vercel.app](https://stelloc-frontend.vercel.app) with Stellar Testnet only.

1. Read the allocation-first explanation and switch between English and Nigerian Pidgin.
2. Open **Create allocation** and inspect each rule field and its explanation.
3. Confirm that the wallet review is explicit and that cancelling returns without submission.
4. Open **Fund allocation**, **Spend safely**, and **Approvals** to verify that funding, requesting, approving, and executing are distinct operations.
5. Open **Check records** and verify that credentials are cleared and sensitive payloads remain masked.
6. Resize to a phone viewport and navigate with the keyboard to verify the no-sidebar, task-led design.
7. Review the passing GitHub Actions checks for unit, browser, visual, accessibility, and release evidence.

Do not use real funds. The current release is Testnet-only.

## API and environment contract

The public browser variable is the backend origin only:

```env
NEXT_PUBLIC_BACKEND_URL=https://your-testnet-backend.example
NEXT_PUBLIC_STELLAR_NETWORK=testnet
```

No secret belongs in `NEXT_PUBLIC_*`. Remote Preview and Production builds require HTTPS and reject localhost. Preview and Production UI builds may intentionally share the public Testnet API because the product is currently Testnet-only. The network defaults to Testnet and the build rejects every non-Testnet value.

## Verification commands

```sh
npm ci
npm run typecheck
npm test
npm run lint
npm run build
npm run budget
npm run test:e2e
npm run test:a11y
```

The release tag is created only after the protected branch checks and Vercel deployment status pass.

## Release scope

Version `v0.1.0` is the first public Testnet frontend release. It includes the allocation workspace, funding, payment and approval flows, team onboarding, records, wallet safety, responsive/accessibility work, Nigerian Pidgin localisation, deployment controls, and automated quality gates.

Future contributor issues improve depth and usability independently; they do not invalidate the completed v0.1.0 Testnet workflow.
