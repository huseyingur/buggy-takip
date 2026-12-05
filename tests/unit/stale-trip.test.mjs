import assert from "node:assert/strict";
import { test } from "node:test";
import { isStaleTrip, STALE_TRIP_HOURS } from "../../lib/stale-trip.ts";

const NOW = Date.parse("2026-12-05T12:00:00Z");
const hoursAgo = (h) => new Date(NOW - h * 3_600_000).toISOString();

test("a trip shorter than the threshold is not stale", () => {
  assert.equal(isStaleTrip(hoursAgo(1), NOW), false);
  assert.equal(isStaleTrip(hoursAgo(STALE_TRIP_HOURS - 0.01), NOW), false);
});

test("a trip at or past the threshold is stale", () => {
  assert.equal(isStaleTrip(hoursAgo(STALE_TRIP_HOURS), NOW), true);
  assert.equal(isStaleTrip(hoursAgo(12.6), NOW), true);
});

test("the threshold can be overridden", () => {
  assert.equal(isStaleTrip(hoursAgo(3), NOW, 2), true);
  assert.equal(isStaleTrip(hoursAgo(3), NOW, 4), false);
});

test("an invalid date never raises the reminder", () => {
  assert.equal(isStaleTrip("not a date", NOW), false);
});
