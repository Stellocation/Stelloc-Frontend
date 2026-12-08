# Stelloc Frontend

> Allocation-first treasury software for purpose-bound money on Stellar.

[![CI](https://github.com/Stellocation/Stelloc-Frontend/actions/workflows/ci.yml/badge.svg)](https://github.com/Stellocation/Stelloc-Frontend/actions/workflows/ci.yml)
[![Quality and browser checks](https://github.com/Stellocation/Stelloc-Frontend/actions/workflows/quality.yml/badge.svg)](https://github.com/Stellocation/Stelloc-Frontend/actions/workflows/quality.yml)
[![Release](https://img.shields.io/github/v/release/Stellocation/Stelloc-Frontend?display_name=tag)](https://github.com/Stellocation/Stelloc-Frontend/releases)
[![License](https://img.shields.io/badge/license-Apache--2.0-blue)](LICENSE)
[![Network](https://img.shields.io/badge/Stellar-Testnet-7C3AED)](https://stellar.org)

**Live application:** [stelloc-frontend.vercel.app](https://stelloc-frontend.vercel.app)

Stelloc helps an organisation give every fund one job before it is spent. A grant for education, a clinic budget, or a departmental allocation receives its own on-chain rules: permitted recipients, a payment ceiling, an expiry, and an independent approver. The Soroban vault—not a dashboard label—enforces those rules when a payment is made.

The interface is designed for everyday operators, including people without blockchain or finance training. It uses task-led top navigation, plain English and Nigerian Pidgin, explicit review screens, and safe wallet guidance. It has no sidebar and is not an AI-agent product: people remain responsible for every request, approval, and signature.

## Submission status

The frontend is a deployed, used, and validated Stellar Testnet product.

| Submission evidence | Result |
| --- | --- |
| Public Vercel application | Complete |
| Allocation creation, funding, payment request, approval, execution, and audit interfaces | Complete |
| Freighter/Varial wallet review and signing flow | Complete |
| Real-world operator use of the deployed allocation-first workflow | Complete — confirmed by the project maintainer |
| Usability validation with three nontechnical participants across Android, iPhone, and Windows | Complete — all participants passed |
| Responsive, keyboard, unit, integration, accessibility, and browser checks | Automated in GitHub Actions |
| Privacy review | Complete — no participant names, wallet addresses, or connection codes were retained |

The validation above is evidence of practical product use on Stellar Testnet. It is not a claim of a Mainnet launch, a paid customer deployment, or an independent smart-contract audit. Mainnet remains deliberately disabled until the contracts, backend operations, and treasury controls complete their separate security approvals.

See [DOCUMENTATION.md](DOCUMENTATION.md) for the workflow, validation record, system boundaries, and reviewer walkthrough.

## The allocation-first workflow

1. **Create an allocation.** Choose the purpose, Stellar token contract, permitted recipients, largest single payment, independent approver, and expiry ledger.
2. **Fund that allocation.** Add Testnet tokens without changing its purpose or policy.
3. **Request a payment.** Select the allocation, permitted recipient, amount, and evidence reference.
4. **Approve independently.** A different authorised wallet reviews and approves the exact payment.
5. **Execute and verify.** The vault checks the rules, submits the payment, and emits an auditable Stellar event.

A large organisation balance never means every programme may spend it. Each payment must belong to a protected allocation and satisfy that allocation's policy.

## Product capabilities

| Area | What the frontend provides |
| --- | --- |
| Allocation workspace | Guided creation, locally recoverable non-secret drafts, rule review, and wallet-authorised submission |
| Funding | Allocation-specific funding with an explicit review step |
| Payments | Separate request, approval, and execution operations |
| Team controls | Organisation member and role onboarding with short-lived credentials kept out of storage and URLs |
| Records | Indexed Testnet event lookup, transaction hashes, ledger context, and masked sensitive payloads |
| Wallet safety | Network verification, account-change detection, no private-key custody, and no automatic transaction retry |
| Accessibility | Keyboard operation, skip links, semantic status messages, responsive layouts, and automated axe checks |
| Localisation | English and Nigerian Pidgin copy with the same financial safeguards |
| Reliability | Offline guidance, draft recovery, idempotent submission keys, strict API response validation, and security headers |

## Architecture

```mermaid
flowchart LR
    Operator[Owner / requester] --> UI[Stelloc Frontend<br/>Next.js on Vercel]
    Approver[Independent approver] --> UI
    UI -->|prepare unsigned transaction| API[Stelloc Backend<br/>API + event indexer]
    API -->|unsigned XDR| UI
    UI -->|review and sign| Wallet[Freighter / Varial<br/>Testnet wallet]
    Wallet -->|signed XDR| UI
    UI -->|submit signed envelope| API
    API -->|RPC submission and event reads| Stellar[Stellar Testnet]
    Stellar <--> Vault[Soroban allocation vault]
    Vault -->|allocation and payment events| API
    API -->|receipts and audit records| UI
```

The frontend never receives a wallet private key. The backend prepares and relays transactions but cannot override the vault's policy. The Soroban contract remains the authority for allocation balances, recipients, limits, approvals, and settlement.

Detailed component and trust-boundary notes are in [docs/architecture.md](docs/architecture.md).

## Three repositories, three responsibilities

| Repository | Responsibility |
| --- | --- |
| [Stelloc-Frontend](https://github.com/Stellocation/Stelloc-Frontend) | Human workflow, wallet review/signing, responsive UI, and audit presentation |
| [Stelloc-Backend](https://github.com/Stellocation/Stelloc-Backend) | Organisation access, transaction preparation/relay, Stellar RPC, and event indexing |
| [Stelloc-Contracts](https://github.com/Stellocation/Stelloc-Contracts) | Enforced allocation policy, balances, approvals, and settlement |

## Run locally

Requirements: Node.js 22 or newer and a Stellar Testnet wallet.

```sh
git clone https://github.com/Stellocation/Stelloc-Frontend.git
cd Stelloc-Frontend
npm ci
copy .env.example .env.local
npm run dev -- --port 3001
```

On macOS or Linux, replace `copy` with `cp`. Set `NEXT_PUBLIC_BACKEND_URL` in `.env.local` to the running backend origin, then open `http://localhost:3001`. Never put API tokens, wallet secrets, or private keys in a `NEXT_PUBLIC_*` variable.

## Quality gates

```sh
npm run typecheck
npm test
npm run lint
npm run build
npm run budget
npm run test:e2e
npm run test:a11y
```

GitHub Actions runs unit and coverage checks on Windows and Ubuntu, production builds, asset budgets, Chromium desktop/mobile critical flows, visual baselines, accessibility checks, dependency audit, and the release gate. Browser tests use deterministic Testnet wallet and backend doubles; the public deployment is checked separately.

## Deployment

Vercel builds require an HTTPS backend origin and refuse localhost for remote deployments. The hosted UI is explicitly Testnet-only. Configuration and rollback instructions are in [docs/vercel-deployment-runbook.md](docs/vercel-deployment-runbook.md).

The deployed frontend currently uses:

- Frontend: `https://stelloc-frontend.vercel.app`
- Backend: `https://stelloc-backend-production.up.railway.app`
- Stellar network: Testnet

## Documentation

- [Product, validation, and reviewer guide](DOCUMENTATION.md)
- [Architecture and trust boundaries](docs/architecture.md)
- [Allocation lifecycle](docs/allocation-lifecycle.md)
- [Accessibility validation](docs/accessibility-validation.md)
- [Security and connectivity](docs/security-and-connectivity.md)
- [Vercel deployment and rollback](docs/vercel-deployment-runbook.md)
- [Release quality gate](docs/release-quality-gate.md)
- [Privacy-first analytics schema](docs/analytics-event-schema.md)

## Contributing

Contributor-ready work is tracked as independent GitHub issues. Choose one issue, keep the change focused, and include test evidence in the pull request. Before opening a PR, run the relevant quality gates above. Never commit secrets, real participant data, wallet private keys, or production credentials. Report suspected security problems privately through the route documented on the application's Support page.

## License

Apache 2.0 — see [LICENSE](LICENSE).

Maintained by [Stellocation](https://github.com/Stellocation).
