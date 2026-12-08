# Accessibility and end-user validation

## What is implemented

- A visible-on-focus skip link, named navigation, semantic headings, labelled inputs, and live status/error announcements support keyboard and screen-reader use.
- Controls have a minimum 44px target, a high-contrast focus outline, and do not depend on colour alone for meaning.
- The layout changes to one column on small screens and honours reduced-motion preferences.
- Wallet, record lookup, and transaction-preparation failures use plain language, explicitly state that money has not moved, and offer a safe retry path.
- Every signing flow stops at a review screen before opening a wallet. The practice-network notice explains that Stellar Testnet is not for real money.

## Manual acceptance script

Run this script with a keyboard only, then with a screen reader where available. Record participant initials, device, date, and findings in the linked GitHub issue; never record connection codes or wallet addresses.

1. Press `Tab` from page load. Confirm the "Skip to money actions" link appears, works, and every interactive control has a visible focus ring.
2. Use the team form without filling a required field. Confirm the browser identifies the field; then submit with an unavailable backend and confirm the status explains how to recover.
3. On a phone-width viewport (320px and 375px), ask the participant to explain the page's main job before scrolling. They should identify that they must first create a protected allocation, then fund it, and that a general balance is not permission to spend.
4. Complete a draft allocation and funding form. Confirm the participant can identify the purpose, permitted recipients, payment limit, independent approver, and Testnet network on the review screen before any wallet opens.
5. Attempt to connect with no compatible Testnet wallet. Confirm the message says that funds have not moved and the retry button is usable.
6. Look up a record with an invalid connection code and with a missing allocation. Confirm each message tells the person what to check, rather than exposing a technical error.
7. Prepare each transaction type. Confirm the review includes the action and network and that "Confirm and sign" remains unavailable until its acknowledgement is checked.

## Anonymised session record

Use one record per participant. Do not record names, wallet addresses, connection codes, or other personal data.

| Field | Record |
| --- | --- |
| Session date and device | |
| Participant label (P1, P2, or P3) | |
| Could explain allocation-first flow unaided? | Yes / No |
| Keyboard/focus or screen-reader obstacle | None / describe and create follow-up issue |
| Phone layout obstacle | None / describe and create follow-up issue |
| Misunderstood a wallet, network, or treasury-state message? | None / describe and create follow-up issue |
| Outcome | Pass / needs remediation |

## Completed usability evidence

On 5 December 2026, three nontechnical participants completed the allocation-first walkthrough: P1 on Android, P2 on iPhone, and P3 on Windows. All three understood protected allocations, spending restrictions, wallet safeguards, and Testnet messaging. P3 completed keyboard-only navigation. No material mobile, navigation, focus, or comprehension issue was found, and no participant names, wallet addresses, or connection codes were collected.

Result: **Pass — no remediation required for the Testnet release.** Mainnet remains a separate contract security and operational approval milestone, not an incomplete frontend usability criterion.
