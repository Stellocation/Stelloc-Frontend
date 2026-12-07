import test from "node:test";
import assert from "node:assert/strict";
import { addShortcut, readShortcuts, REGISTRY_KEY, trackAllocation } from "../app/allocation-registry.ts";

function withStorage(run) {
  const values = new Map();
  globalThis.localStorage = {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
    removeItem: (key) => values.delete(key),
  };
  globalThis.window = { dispatchEvent: () => {} };
  globalThis.Event = class { constructor(type) { this.type = type; } };
  return run(values);
}

test("corrupted or non-array registry data is safely ignored", () => withStorage((values) => {
  values.set(REGISTRY_KEY, "{not json");
  assert.deepEqual(readShortcuts(), []);
  values.set(REGISTRY_KEY, "{}");
  assert.deepEqual(readShortcuts(), []);
}));

test("only numeric allocation IDs are accepted", () => withStorage(() => {
  assert.equal(addShortcut("not-an-id"), false);
  assert.equal(addShortcut("101"), true);
  assert.deepEqual(readShortcuts(), [{ id: "101", purpose: "", fundingSource: "" }]);
}));

test("tracking an existing allocation updates metadata without duplicates", () => withStorage(() => {
  trackAllocation({ id: "101", purpose: "Clinic", fundingSource: "Grant" });
  trackAllocation({ id: "101", purpose: "School", fundingSource: "Department" });
  assert.deepEqual(readShortcuts(), [{ id: "101", purpose: "School", fundingSource: "Department" }]);
  assert.equal(addShortcut("101"), true);
  assert.deepEqual(readShortcuts(), [{ id: "101", purpose: "School", fundingSource: "Department" }]);
}));

test("invalid objects are excluded from local navigation shortcuts", () => withStorage((values) => {
  values.set(REGISTRY_KEY, JSON.stringify([{ id: "22", purpose: "Grant", fundingSource: "" }, { id: "abc", purpose: "", fundingSource: "" }, { id: "1", purpose: 4, fundingSource: "" }]));
  assert.equal(readShortcuts().length, 1);
}));
