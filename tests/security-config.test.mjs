import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("CSP and essential security headers are configured", () => {
  const source = readFileSync("next.config.ts", "utf8");
  for (const header of ["Content-Security-Policy", "Referrer-Policy", "X-Content-Type-Options", "X-Frame-Options", "Permissions-Policy"]) {
    assert.ok(source.includes(header), header);
  }
  assert.ok(source.includes("frame-ancestors 'none'"));
  assert.ok(source.includes("object-src 'none'"));
});
test("credentials not persisted in app reliability utility", () => {
  const source = readFileSync("app/reliability.ts", "utf8");
  assert.ok(!source.includes("localStorage.setItem(\"token\""));
});
