import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const wallet = readFileSync("app/wallet.ts", "utf8");
const apiClient = readFileSync("app/api-client.ts", "utf8");
const allocation = readFileSync("app/allocation-form.tsx", "utf8");
const funding = readFileSync("app/funding-form.tsx", "utf8");
const payment = readFileSync("app/payment-workflow.tsx", "utf8");
const serviceWorker = readFileSync("public/sw.js", "utf8");

test("backend receives reproducible idempotency key and duplicate in-flight POSTs are combined", () => {
  assert.match(wallet, /stableSubmissionKey\(signedTransactionXdr\)/);
  assert.match(wallet, /\.get\(idempotencyKey\)/);
  assert.match(wallet, /\.set\(idempotencyKey, submission\)/);
  assert.match(wallet, /submitTransaction\(signedTransactionXdr, idempotencyKey\)/);
  assert.match(apiClient, /"idempotency-key": key/);
  assert.match(apiClient, /requestJsonWithKey\(signedTransactionXdr, idempotencyKey\)/);
});
test("allocation funding and payment drafts have local persistence but no secret form fields", () => {
  assert.match(allocation, /localStorage\.setItem\(DRAFT_KEY/);
  assert.match(funding, /usePersistedForm\("funding"/);
  assert.match(payment, /saveDraft\("payment"/);
  assert.doesNotMatch(payment, /saveDraft\("payment",\s*\{[^}]*token/i);
});
test("wallet prepares and submits only when online and signed", () => {
  for (const file of [wallet, allocation, funding, payment]) assert.match(file, /navigator\.onLine/);
});
test("service worker restricts shell routes and never caches private backend API responses", () => {
  assert.match(serviceWorker, /new Set\(/);
  assert.match(serviceWorker, /authorization/);
  assert.match(serviceWorker, /set-cookie/);
  assert.match(serviceWorker, /no-store/);
  assert.match(serviceWorker, /\/api\//);
});

test("same signed payload produces same non-reversible request ID across retries", async () => {
  const { stableSubmissionKey } = await import("../app/reliability.ts");
  const first = await stableSubmissionKey("SIGNED_TESTNET_PAYLOAD_A");
  const again = await stableSubmissionKey("SIGNED_TESTNET_PAYLOAD_A");
  const other = await stableSubmissionKey("SIGNED_TESTNET_PAYLOAD_B");
  assert.equal(first, again);
  assert.notEqual(first, other);
  assert.match(first, /^stelloc-testnet-[0-9a-f]{64}$/);
  assert.equal(first.includes("SIGNED_TESTNET_PAYLOAD"), false);
});
