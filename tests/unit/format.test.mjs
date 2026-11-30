import assert from "node:assert/strict";
import { test } from "node:test";
import { batteryTone, dayRange, formatDuration } from "../../lib/format.ts";

test("formatDuration", () => {
  assert.equal(formatDuration(0), "0 dk");
  assert.equal(formatDuration(0.5), "30 dk");
  assert.equal(formatDuration(2.25), "2 sa 15 dk");
  assert.equal(formatDuration(-1), "0 dk");
});

test("batteryTone thresholds at 30 and 60 percent", () => {
  assert.match(batteryTone(29), /red/);
  assert.match(batteryTone(30), /amber/);
  assert.match(batteryTone(59), /amber/);
  assert.match(batteryTone(60), /emerald/);
  assert.match(batteryTone(null), /slate/);
});

test("dayRange covers 24 hours and rejects bad input", () => {
  const range = dayRange("2026-07-15");
  assert.ok(range);
  assert.equal(Date.parse(range.to) - Date.parse(range.from), 24 * 3_600_000);
  assert.equal(dayRange("15.07.2026"), null);
  assert.equal(dayRange("2026-13-45"), null);
});

// Known bug (roadmap R07): times use Istanbul instead of North Cyprus.
test.todo("a winter day starts at midnight in Asia/Famagusta");
