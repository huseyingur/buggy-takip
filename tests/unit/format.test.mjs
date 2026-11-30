import assert from "node:assert/strict";
import { test } from "node:test";
import { batteryTone, dayRange, formatDateTime, formatDuration, formatTime, localDay } from "../../lib/format.ts";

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

test("times are shown in North Cyprus time, winter and summer", () => {
  assert.equal(formatTime("2026-01-15T12:00:00Z"), "14:00");
  assert.equal(formatTime("2026-07-15T12:00:00Z"), "15:00");
  assert.match(formatDateTime("2026-01-15T22:30:00Z"), /^16\.01\.2026 00:30$/);
});

test("a day starts at local midnight", () => {
  assert.equal(dayRange("2026-01-15")?.from, "2026-01-14T22:00:00.000Z");
  assert.equal(dayRange("2026-07-15")?.from, "2026-07-14T21:00:00.000Z");
});

test("clock change days last 23 and 25 hours", () => {
  const hours = (day) => {
    const range = dayRange(day);
    return (Date.parse(range.to) - Date.parse(range.from)) / 3_600_000;
  };
  assert.equal(hours("2026-03-29"), 23);
  assert.equal(hours("2026-10-25"), 25);
  assert.equal(dayRange("2026-02-30"), null);
});

test("localDay rolls over at local midnight", () => {
  assert.equal(localDay(new Date("2026-01-15T21:59:00Z")), "2026-01-15");
  assert.equal(localDay(new Date("2026-01-15T22:00:00Z")), "2026-01-16");
});
