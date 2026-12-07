import assert from "node:assert/strict";

const supplied = process.env.DEPLOYMENT_URL ?? process.argv[2];
assert.ok(supplied, "Provide a deployed frontend HTTPS URL.");
const url = new URL(supplied);
assert.equal(url.protocol, "https:", "Only an HTTPS deployment can be verified.");
assert.ok(url.hostname && !["localhost", "127.0.0.1"].includes(url.hostname), "Public deployment required.");

const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(15000) });
assert.ok(response.ok(), "Deployment did not respond successfully: " + response.status);
const header = (name) => response.headers.get(name) ?? "";
assert.match(header("content-security-policy"), /default-src 'self'/);
assert.match(header("content-security-policy"), /frame-ancestors 'none'/);
assert.match(header("content-security-policy"), /object-src 'none'/);
assert.equal(header("x-frame-options").toUpperCase(), "DENY");
assert.equal(header("x-content-type-options").toLowerCase(), "nosniff");
assert.ok(header("referrer-policy"), "Missing Referrer-Policy");
assert.ok(header("permissions-policy"), "Missing Permissions-Policy");
console.log("Deployed security headers verified for: " + url.origin);
