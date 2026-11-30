import assert from "node:assert/strict";
import { test } from "node:test";
import { checkWrite, SAVE_FAILED, saveFailed } from "../../lib/action-result.ts";

test("a changed row counts as success", () => {
  assert.equal(checkWrite("x", { data: [{ id: 1 }], error: null }), undefined);
});

test("a database error or zero changed rows is reported", (t) => {
  const log = t.mock.method(console, "error", () => {});
  assert.deepEqual(checkWrite("x", { data: null, error: { message: "boom" } }), { error: SAVE_FAILED });
  assert.deepEqual(checkWrite("x", { data: [], error: null }), { error: SAVE_FAILED });
  assert.equal(log.mock.callCount(), 2);
});

test("only code and message are logged, never row details", (t) => {
  const log = t.mock.method(console, "error", () => {});
  saveFailed("x", { code: "23505", message: "duplicate", details: "Key (name)=(gizli)" });
  assert.ok(!log.mock.calls[0].arguments.join(" ").includes("gizli"));
});
