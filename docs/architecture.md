# Frontend architecture and trust boundaries

## System diagram

```mermaid
flowchart TB
    subgraph Browser[User browser]
      UI[Next.js interface]
      State[Non-secret draft and shortcut state]
      Review[Human-readable transaction review]
      UI <--> State
      UI --> Review
    end

    Owner[Owner / requester] --> UI
    Approver[Independent approver] --> UI
    Review --> Wallet[Freighter / Varial wallet]
    UI -->|HTTPS: prepare transaction| API[Stelloc Backend]
    API -->|Unsigned XDR| Review
    Wallet -->|Signed XDR only| UI
    UI -->|HTTPS: submit signed envelope| API

    subgraph Stellar[Stellar Testnet]
      RPC[Stellar RPC]
      Vault[Soroban allocation vault]
      Token[Stellar asset contract]
      RPC <--> Vault
      Vault <--> Token
    end

    API <--> RPC
    Vault -->|Contract events| Indexer[Backend event indexer]
    Indexer -->|Masked audit view| UI
```

## Trust boundaries

1. **Human-to-browser:** operators are shown the action, allocation/payment identity, network, amount, recipient, and relevant policy before the wallet opens.
2. **Browser-to-wallet:** private keys never enter Stelloc. A wallet signature is requested only after explicit review confirmation.
3. **Browser-to-backend:** only an HTTPS origin is accepted in deployed environments. Organisation credentials are request-scoped and are not placed in storage, logs, analytics, or URLs.
4. **Backend-to-Stellar:** the backend may prepare and relay an envelope, but a valid user signature and the contract policy are still required.
5. **Contract authority:** on-chain allocation state is authoritative. Local purpose labels and navigation shortcuts cannot grant spending permission.

## Frontend components

| Component | Responsibility |
| --- | --- |
| `workspace-context.tsx` | Connected wallet state and task-led navigation shell |
| `allocation-form.tsx` | Guided policy definition and transaction preparation |
| `funding-form.tsx` | Allocation-specific deposit review |
| `payment-workflow.tsx` | Payment request, approval, rejection, and execution controls |
| `transaction-review.tsx` | Explicit pre-signing confirmation boundary |
| `wallet.ts` | Provider selection, Testnet/account checks, signing, and receipt refresh |
| `api-client.ts` | Typed API boundary, timeouts, safe GET retry, and response validation |
| `live-audit.tsx` / `portfolio.tsx` | Indexed event presentation and masked audit data |

## Failure safety

- POST operations are not automatically retried because a timed-out transaction may already have been submitted.
- Stable idempotency keys prevent duplicate in-flight submission of the same signed envelope.
- A pending receipt is not displayed as settled.
- Wallet network and account changes invalidate the active connection.
- Remote builds reject non-HTTPS and localhost API origins.
- Offline mode preserves only non-secret drafts and prevents signing/submission.
