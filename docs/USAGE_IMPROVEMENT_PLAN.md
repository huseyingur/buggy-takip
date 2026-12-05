# Usage Improvement Plan

Source: usage analysis of 26 Nov – 5 Dec 2026 (project doc `buggy-takip-kullanim-analizi-2026-12-05`). Read-only queries on the live database, plus a read of the code on `development` and the live definitions of `start_trip`, `end_trip`, `stop_charging`, `generate_alerts`.

**Status: owner decisions received on 5 Dec 2026 (see "Decisions"). Wave A is being implemented on separate branches; Wave B exists only as SQL files in the repository and is not applied to the database.** 🔒 = needs the owner's approval before it is done (see `AGENTS.md`). Every work package is its own branch from `development` and its own pull request into `development`.

## What the data says (short)

| Finding | Evidence |
|---|---|
| Hand-over leaves trips unclosed | 8 of 33 trips auto-closed by the next driver (`yeni_surucu`), all on B-11, rising (1,1,1,3,2 per day). No end km / battery. About 233 km (42% of B-11's odometer movement) belongs to nobody |
| "Put on charge" is faked as a trip | Two trips of 21 s and 46 s, 0 km, battery unchanged, `left_on_charge = true` |
| Km typos pass | 1,102 km in 6 minutes on B-10; start 889 km above the last recorded end |
| Charge end % is lost | 2 of 13 finished charging sessions have `ended_battery_pct` (both entered by the admin). `start_trip` closes a charge without it, although the driver types the battery % in the same form |
| Alerts are noise | 37 of 38 alerts open. 12 `uzun_sarj` fire every night because `generate_alerts(12, 12)` treats an overnight charge as too long |
| Nobody can see usage | No last-seen data; `last_sign_in_at` is useless with long sessions. 5 of 11 accounts never produced a record |
| Faults never leave "open" | 9 incidents open for 9.4 days, 0 expenses, 0 photos. Supervisors have `fixTrip` and `resolveAlert` but did not use them (0 supervisor closes) |
| Call module untested in real use | 10 calls, all by admin/supervisor; no `reception` account exists |

## Work packages

Effort: S under 2 h · M half to one day · L more than one day (estimates).

### Wave A: no database change (can start once thresholds are agreed)

| # | Package | Change | Files (expected) | Cx |
|---|---|---|---|---|
| U1 | **Usage and data-quality page** `/panel/kullanim` (staff only, read-only) | Per user: last record, 7-day counts, share of own trips closed by themselves, photos. Per buggy: last trip, days idle. Lists: trips closed without end km, finished charges without %, incidents older than 7 days, open alerts by type, accounts with no records. Each row links to the existing `/panel/gecmis` fix form. RLS already lets staff read `trips`, `profiles`, `charging_sessions`, `alerts`, `incidents` | `app/panel/kullanim/page.tsx`, `lib/usage-report.ts`, `components/nav-links.tsx` | M |
| U2 | ~~Km plausibility confirmation~~ | **Dropped by the owner (5 Dec 2026).** No km thresholds or confirmation step | – | – |
| U3 | **Forgotten-trip reminder** | On `/sofor`, banner when the driver's own open trip is older than 8 h ("Kullanımınız X saattir açık. Bıraktınız mı?") with a link to the end form. (Showing who holds a buggy and since when on the take page needs a change to `buggy_board()`, because RLS hides other drivers' trips: moved to Wave B as part of U5.) | `app/sofor/page.tsx`, `lib/stale-trip.ts`, `tests/` | S |
| U4 | **Alert clean-up for supervisors** | "Çözüldü" for a whole alert type at once, and a count per type on the panel. Uses the existing `resolveAlert` update (RLS allows staff update). No change to alert generation | `app/panel/actions.ts`, `app/panel/page.tsx` | S |

### Wave B: database changes 🔒 (each needs: backup, R05 schema in Git first, owner approval, SQL file plus rollback file as in `schema-adim16-*.sql`)

| # | Package | Change | Cx |
|---|---|---|---|
| U5 | **Inherit end values on take-over** | In `start_trip`, when an old trip on the same buggy is auto-closed, set its `end_km = p_start_km`, `end_battery_pct = p_start_battery` (the buggy has not moved between the two drivers). Also set `charging_sessions.ended_battery_pct = p_start_battery` when a charge is closed by a take-over. `close_reason = 'yeni_surucu'` stays, so these rows remain identifiable as inferred. Update the alert text ("Bitiş km ve şarj bilgisi eksik"). **Approved:** unrecorded km driven in between is attributed to the previous driver. Also extend `buggy_board()` with the holder's name and `started_at` so the take page can show who holds a buggy and since when | S |
| U6 | **"Şarja tak" without a trip** | New function `start_charging(p_buggy_id, p_battery)`: role guard with `coalesce(app_role() in (...), false)`, closes any open trip on that buggy (as in U5), opens a charging session, `search_path` set, `anon` and public execute revoked. Button on the buggy card for drivers and staff. Keeps "one open trip and one open charge per buggy" | M |
| U7 | **Alert lifecycle** | **Threshold stays at 12 h** (owner decision): `generate_alerts(12, 12)` is not changed. Only addition: auto-resolve alerts when the cause ends (trip closed, charge ended, incident closed, call finished), so the list does not fill with stale items. U4 is the manual clean-up in the meantime | S |
| U8 | **Last seen** (approved) | `profiles.last_seen_at`, function `touch_last_seen()` (at most once per 10 min), small client heartbeat. Touches no auth code. U1 reads existing records and works without it; U8 adds true "last opened the app" data | M |
| U9 | ~~Km upper bound in the database (R10)~~ | **Dropped by the owner (5 Dec 2026).** | – |

### Wave C: process (no code)

1. Create a real `reception` account; run the call module live for a week. Clean the 10 test calls, 8 call alerts and the B-03 test trip (destructive: owner approves the SQL; the clean-up SQL already exists).
2. 10-minute hands-on session for the 5 accounts with no records; deactivate those that will not use the app.
3. Shift hand-over rule: the outgoing driver ends the trip or puts the buggy on charge before leaving. Supervisor checks the open-trip list at shift end (U1 and U3 support this).
4. Review the 9 open incidents with the supervisor: close the repaired, set service status and photos on the rest.
5. 15-minute weekly review of the targets below.

## Suggested order

1. Wave A: U3, U4, U1 (separate branches, pull requests into `development`).
2. Backup (R04) and schema in Git (R05), then Wave B in one reviewed SQL file set: U5, U7 auto-resolve, U6, U8.
3. Wave C item 1 (test-data clean-up) after the backup.

## Decisions (5 Dec 2026)

| # | Question | Answer |
|---|---|---|
| 1 | U2 thresholds | No km thresholds. U2 and U9 dropped |
| 2 | U5: attribute in-between km to the previous driver | Yes |
| 3 | U7: charge alert threshold | Stays at 12 h |
| 4 | Test-data clean-up SQL | Approved. Run only after a backup; the SQL is in the repository, not executed |
| 5 | U8 last seen | Yes. No km limit |

## Verification plan

Per `AGENTS.md`: `npm ci`, `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, `npm run test:smoke`, `npm audit`. Pure logic (U3 age check, U1 aggregation) gets unit tests. SQL changes (U5–U8) cannot be tested until a non-production database exists (R15): report them as **not tested** and rehearse on a copy or branch database first. Report each item as implemented / tested / partially tested / not tested / needs manual setup.

## Targets for the next 10 days

| Measure | Now | Target |
|---|---|---|
| Trips closed by their own driver | 76% | 95% or more |
| Trips with end km | 76% | 98% or more |
| Finished charges with end % | 2 of 13 | 80% or more |
| Accounts with at least one record | 6 of 11 | all active accounts |
| Age of the oldest open fault | 9.4 days | 3 days or less |
| Open alerts | 37 | fewer than 5 |

## Risks

- U5 makes a guess (no one drove in between). The `yeni_surucu` marker and the existing `fixTrip` correction keep it visible and correctable.
- U6, U7 and U8 touch `SECURITY DEFINER` functions: follow the NULL-safe guard pattern and the grants of `schema-adim16-guvenlik.sql`.
