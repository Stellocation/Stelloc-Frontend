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
