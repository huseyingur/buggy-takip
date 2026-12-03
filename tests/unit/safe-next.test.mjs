import assert from "node:assert/strict";
import { test } from "node:test";
import { safeNext } from "../../lib/safe-next.ts";

test("in-site paths are kept", () => {
  assert.equal(safeNext("/panel"), "/panel");
  assert.equal(safeNext("/panel?gorunum=cagrilar&liste=kabul"), "/panel?gorunum=cagrilar&liste=kabul");
  assert.equal(safeNext("/b/B-01"), "/b/B-01");
});

test("addresses that could leave the site fall back to the home page", () => {
  const bad = ["", "panel", "https://example.com", "//example.com", "/\\example.com", "/\t/example.com", "/\n/example.com", "/.//example.com", "/a/..//example.com"];
  for (const value of bad) assert.equal(safeNext(value), "/", JSON.stringify(value));
});
