import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const privacy = readFileSync("app/privacy.ts", "utf8");
const onboarding = readFileSync("app/organization-onboarding.tsx", "utf8");
test("telemetry has deep object redaction and consent defaults to off", () => {
  assert.match(privacy, /redactForTelemetry/);
  assert.match(privacy, /Object\.entries\(input\)/);
  assert.match(privacy, /analytics-consent/);
  assert.match(privacy, /=== "yes"/);
});
test("the connection code is held in component state and entered as password", () => {
  assert.ok(onboarding.includes('useState("")'));
  assert.match(onboarding, /type="password"/);
  assert.doesNotMatch(onboarding, /localStorage|sessionStorage/);
});

test("runtime telemetry redaction hides nested secrets and Stellar account and contract IDs", async () => {
  const { redactForTelemetry, analyticsAllowed } = await import("../app/privacy.ts");
  const account = "G" + "A".repeat(55);
  const contract = "C" + "B".repeat(55);
  const output = redactForTelemetry({
    authorization: "Bearer SECRET", walletAddress: account,
    nested: [{ secret: "UNSAFE" }, { message: "Bearer CODE " + account + " " + contract }]
  });
  assert.equal(output.authorization, "[REDACTED]");
  assert.equal(output.walletAddress, "[REDACTED]");
  assert.equal(output.nested[0].secret, "[REDACTED]");
  assert.doesNotMatch(output.nested[1].message, /CODE|G[A-Z2-7]{55}|C[A-Z2-7]{55}/);
  assert.equal(analyticsAllowed(), false);
});
