# Issues #37–#41 integration and verification

This branch builds on the public backend routes actually available on December 7, 2026. It is intentionally **Testnet-only**.

## Implemented frontend capabilities

- #37: offline banner, async loading/errors, preserved form inputs across transaction review, explicit unknown submission outcomes; wallet checks before signing.
- #38: authenticated indexed allocation and payment lookup, recipient/date filtering within returned results, sensitive payload suppression, masked JSON export and Stellar Explorer links.
- #39: administrator actions for member creation, additive role grants, allocation-scoped approver authority and authority revocation; explicit confirmation, permission rejection, and session activity record.
- #40: backend preparation/simulation before signing, signing cancellation handling, receipt persistence in local browser, status refresh and export.
- #41: opt-in local notification UI, read/unread control and deep links to this page's affected workspaces; no email/SMS delivery is claimed.

## Next-wave cross-repository enhancements

The current backend API does not yet expose GET organisation members/roles, role revocation, role-scoped audit history, a cross-device notification inbox, or global records search. The frontend therefore presents only the durable server records it can verify and labels local/session-only state accurately. Independent backend issues can add those deeper organisation and search capabilities in the next wave.

Security-sensitive capabilities must fail closed; do not replace these missing server endpoints with fabricated records, client-selected permissions or browser-stored bearer tokens.

## Validation

CI runs unit, lint, build, browser, visual, and accessibility checks. The deployed allocation-first workflow has also been used and validated on Stellar Testnet. Mainnet remains a separate security and operations milestone.

Manual cases:
1. Start preparing a form offline; verify inputs survive.
2. Review without a wallet; cancel signing; verify no false settlement claim.
3. Submit a Testnet transaction and reload; local receipt and status refresh must work. Confirm its hash on Explorer.
4. Search both an allocation ID and a payment ID; test invalid tokens, no matching records, date filter, and JSON export.
5. Attempt a protected admin action as non-admin, then as admin; verify 403 and database audit respectively.
6. Grant and revoke an approval authority; check the backend persisted authoritative change.
7. Enable local alerts; mark read, reload, follow deep links; verify no email/SMS is sent.

The backend's future member list, role removal, server notification, and global-search capabilities are independent enhancements and are not represented as frontend-owned authority.
