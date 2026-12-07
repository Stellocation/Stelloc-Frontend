# Manual screen-reader / keyboard evidence log (#33)

**Status: NOT YET VERIFIED MANUALLY.** Automated Playwright/axe tests in `scripts/accessibility-audit.mjs` are intended to run in GitHub Actions. Those tests do not substitute for a person using a screen reader.

| Test | NVDA/VoiceOver observation | Date / tester | Outcome |
| --- | --- | --- | --- |
| Initial landmark list, skip link and heading hierarchy | Pending manual test | — | Unverified |
| Organisation code entry and neutral failure announcement | Pending manual test | — | Unverified |
| Allocation form constraints and errors | Pending manual test | — | Unverified |
| Funding review and announcement | Pending manual test | — | Unverified |
| Payment request, independent approval and execute actions | Pending manual test | — | Unverified |
| Transaction modal: heading focus, Tab containment, Escape and focus restoration | Pending manual test | — | Unverified |
| Audit record form, status and loading announcement | Pending manual test | — | Unverified |
| Language selector and translated warning equivalence | Pending manual test | — | Unverified |

## Recommended procedure

Test at desktop 200% zoom with Chrome+NVDA (Windows) and at mobile viewport with Safari+VoiceOver. Work only on Stellar Testnet using test credentials. Use `Tab`, `Shift+Tab`, `Enter`, `Space` and `Escape` without a mouse, then navigate headings and landmarks using the screen reader. Record anonymised evidence and link the CI run; do not store wallet addresses or connection codes. An issue cannot be declared manually verified until this log has real observations.
