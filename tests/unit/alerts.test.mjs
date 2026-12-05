import assert from "node:assert/strict";
import { test } from "node:test";
import { ALERT_TYPES, groupAlertsByType, parseAlertType } from "../../lib/alerts.ts";

test("only known alert types are accepted from a form", () => {
  for (const t of ALERT_TYPES) assert.equal(parseAlertType(t), t);
  assert.equal(parseAlertType("bilinmeyen"), null);
  assert.equal(parseAlertType(""), null);
  assert.equal(parseAlertType(null), null);
  assert.equal(parseAlertType(["uzun_sarj"]), null);
});

test("alerts are grouped in a fixed order and empty groups are dropped", () => {
  const alerts = [
    { id: 1, type: "uzun_sarj" },
    { id: 2, type: "yeni_ariza_kaza" },
    { id: 3, type: "uzun_sarj" },
  ];
  const groups = groupAlertsByType(alerts);
  assert.deepEqual(groups.map((g) => g.type), ["yeni_ariza_kaza", "uzun_sarj"]);
  assert.deepEqual(groups[1].items.map((a) => a.id), [1, 3]);
});

test("an alert of an unknown type is kept at the end, not hidden", () => {
  const groups = groupAlertsByType([
    { id: 1, type: "yeni_tur" },
    { id: 2, type: "cagri_bekliyor" },
  ]);
  assert.deepEqual(groups.map((g) => g.type), ["cagri_bekliyor", "yeni_tur"]);
  assert.equal(groups[1].label, "yeni_tur");
});

test("no alerts gives no groups", () => {
  assert.deepEqual(groupAlertsByType([]), []);
});
