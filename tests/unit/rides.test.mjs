import assert from "node:assert/strict";
import { test } from "node:test";
import "../alias.mjs";

// Dynamic import: the alias hook must be registered first.
const { ACTIVE_RIDE_STATUSES, diffMin, dispatchLabel, formatMin } = await import("../../lib/rides.ts");

test("diffMin", () => {
  assert.equal(diffMin("2026-07-15T10:00:00Z", "2026-07-15T10:05:00Z"), 5);
  assert.equal(diffMin("2026-07-15T10:05:00Z", "2026-07-15T10:00:00Z"), 0);
  assert.equal(diffMin(null, "2026-07-15T10:00:00Z"), null);
});

test("formatMin and dispatchLabel fallbacks", () => {
  assert.equal(formatMin(null), "-");
  assert.equal(formatMin(90), "1 sa 30 dk");
  assert.equal(dispatchLabel("unknown"), dispatchLabel("hepsine"));
});

test("finished rides are not active", () => {
  assert.ok(!ACTIVE_RIDE_STATUSES.includes("tamamlandi"));
  assert.ok(!ACTIVE_RIDE_STATUSES.includes("iptal"));
});
