# Localization and financial language readiness (#36)

The `app/i18n.tsx` dictionary is the only source of frontend transaction, onboarding and safety copy. UI components use stable semantic keys with interpolation (`t("requestSubmitted", { hash })`), so numbers, addresses and transaction hashes remain unchanged when users select another language.

## Supported choices

- English (`en`) — complete primary copy.
- Nigerian Pidgin (`pcm`) — complete alternative copy, with equivalent mandatory safeguards.

The accessible language selector changes `html[lang]` as well as visible copy. No locale selection or security credentials are persisted in browser storage; page reload returns to English. Add Yoruba, Hausa or Igbo only after complete local-language review by native speakers and domain reviewers. Untranslated or unreviewed choices must **not** appear as selectable completed translations.

## Non-negotiable meaning across translations

- Testnet is practice-only and real money must not be used.
- A successful request or submitted transaction is not proof of final on-chain settlement.
- A payment requester needs an independent approver.
- An organisation connection code must never be shared or stored in browser URLs, cookies or persistent storage.
- An unsuccessful member lookup must not disclose organisation membership.
- Transaction review must occur before the wallet is asked to sign.
- No general treasury balance authorises spending from an unapproved allocation.

## Contributor checklist

1. Add the same key to both `messages.en` and every supported locale in `app/i18n.tsx`. TypeScript ensures no supported locale is missing a key.
2. Translate *intent* and financial meaning, not jargon word-for-word. Keep ledger hashes, amounts and Stellar addresses exact.
3. Run `npm run lint`, `npm run build` and the Playwright axe checks in CI for every selectable language.
4. Ask reviewers who speak the language to check all seven safeguards and document review date and reviewer role before promoting a new language.
5. Avoid translating technical IDs, contract addresses or network names into ambiguous terms.
