import assert from "node:assert/strict";
import { test } from "node:test";
import { dayRange } from "../../lib/format.ts";
import { groupRides, parseRideList, toRideRow } from "../../lib/panel-rides.ts";

const ride = (id, status, created_at, extra = {}) => ({
  id, status, created_at, accepted_at: null, completed_at: null, cancelled_at: null, driver_name: null, ...extra,
});
const ids = (list) => list.map((r) => r.id);
const day = dayRange("2026-11-30"); // 29.11 22:00Z - 30.11 22:00Z

test("open calls from earlier days stay listed; today follows North Cyprus time", () => {
  const groups = groupRides(
    [
      ride("old-wait", "bekliyor", "2026-11-27T10:00:00Z"),
      ride("assigned", "atandi", "2026-11-30T09:00:00Z"),
      ride("accepted", "kabul", "2026-11-28T10:00:00Z"),
      ride("picked", "alindi", "2026-11-30T10:00:00Z"),
      ride("done-late", "tamamlandi", "2026-11-29T21:34:00Z", { completed_at: "2026-11-30T09:50:00Z" }),
      ride("cancelled", "iptal", "2026-11-29T22:30:00Z", { cancelled_at: "2026-11-30T11:00:00Z" }),
      ride("yesterday", "tamamlandi", "2026-11-29T10:00:00Z", { completed_at: "2026-11-29T21:59:00Z" }),
    ],
    day,
  );
  assert.deepEqual(ids(groups.bekleyen), ["old-wait", "assigned"]);
  assert.deepEqual(ids(groups.kabul), ["accepted", "picked"]);
  assert.deepEqual(ids(groups.acilan), ["picked", "assigned", "cancelled"]);
  assert.deepEqual(ids(groups.kapanan), ["cancelled", "done-late"]);
});

test("driver name counts as accepted only after acceptance", () => {
  const assigned = toRideRow(ride("a", "atandi", "2026-11-30T09:00:00Z", { driver_name: "Ali" }));
  assert.equal(assigned.assigned_name, "Ali");
  assert.equal(assigned.accepted_name, null);
});

test("unknown list falls back to waiting calls", () => {
  assert.equal(parseRideList("x"), "bekleyen");
  assert.equal(parseRideList("kapanan"), "kapanan");
});
