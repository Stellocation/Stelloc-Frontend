# Stelloc interface system — version 1

## Visual direction (#34, #35)

Stelloc should read as a practical community finance service, not a trading terminal. The visual language takes cues from everyday printed forms, institutional record books and clear public notices found across African cities, rather than motifs associated with any particular ethnicity. That is a design principle, not a claim of universal African aesthetic identity.

- **Typography:** Georgia for confident editorial headings; Segoe UI/Arial for readable controls and supporting copy; no network-based font loads.
- **Palette:** warm paper `#faf8f2`, forest ink `#1c302b`, leaf `#d8e8b7`, clay `#ead7c7`, terracotta accent `#954a31`; contrast-sensitive copy uses ink on light surfaces. Do not render text in terracotta on colored backgrounds without verifying contrast.
- **Layout:** content-first hierarchy, large labels, clear transaction boundaries, minimal ornament and no finance-chart decoration. CSS-only diagonal paper texture on the hero avoids an image download. A narrow mobile viewport stacks all major columns.
- **Imagery:** prefer documented programme activity (clinic/school/community meeting) with consent, factual captions, alt text, and local relevance; avoid generic stock portraits or "tribal" clip art. No external imagery is loaded by default.
- **Bandwidth:** no downloaded display fonts, icon packs, motion libraries, photos, canvas or video required for primary tasks; server-rendered layout and browser-native inputs remain operable.
- **Accessibility:** 44px controls, visible keyboard focus, no colour-only state, reduced-motion override, high-contrast override, text labels and polite/assertive status regions.

## Reusable components

| Component | Location | States |
| --- | --- | --- |
| Button | `app/ui.tsx` | primary, secondary, danger; default, hover, focus, disabled, busy |
| Field | `app/ui.tsx` | label, optional hint, invalid via native constraints |
| Status | `app/ui.tsx` | standard status or assertive error |
| Card | `app/ui.tsx` | bordered light surface |
| DetailList | `app/ui.tsx` | semantic description pairs |
| DataTable | `app/ui.tsx` | scrollable labelled table with native headers |
| Timeline | `app/ui.tsx` | ordered numbered steps |
| Modal | `app/ui.tsx` | focus entry, focus cycling, Escape, focus restoration |
| TransactionReview | `app/transaction-review.tsx` | unchecked, ready to sign, busy signing, failure |

## Tokens and usage

Tokens live in `app/styles.css` under `:root`. Use `--ink`, `--paper`, `--line`, `--focus`, `--space-*`, `--surface` and semantic variant classes. Reuse `Button`, `Field`, `Status` and `DetailList` rather than adding new finance-specific button, label or status styles. Tables and timelines have native semantics, not div-based imitation.

Never use a success message as proof of final chain settlement. Always present wallet-signature review and preserve the distinction between a request, approval, and an executed payment.
