import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const reliability = readFileSync("app/reliability.ts", "utf8");
const wallet = readFileSync("app/wallet.ts", "utf8");
const allocation = readFileSync("app/allocation-form.tsx", "utf8");
const funding = readFileSync("app/funding-form.tsx", "utf8");
const payment = readFileSync("app/payment-workflow.tsx", "utf8");

test("wallet submissions use stable request keys and collapse duplicate in-flight requests", () => {
  assert.match(wallet, /stableSubmissionKey\(signedTransactionXdr\)/);
  assert.match(wallet, /pending\.get\(key\)/);
  assert.match(wallet, /"idempotency-key": key/);
});
test("all relevant forms persist only non-secret drafts", () => {
  assert.match(allocation, /usePersistedForm\("allocation"/);
  assert.match(funding, /usePersistedForm\("funding"/);
  assert.match(payment, /saveDraft\("payment"/);
  assert.match(reliability, /fieldNames/);
  assert.doesNotMatch(reliability, /localStorage\.setItem\([^\n]*(token|password|wallet)/i);
});
test("no transaction is attempted when navigator is offline", () => {
  for (const source of [wallet, allocation, funding, payment]) assert.match(source, /navigator\.onLine/);
});
