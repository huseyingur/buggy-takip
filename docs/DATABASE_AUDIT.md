# Database Audit

Supabase Postgres 17, `eu-west-3`. Read-only queries, 29–30 November 2026.

## Model
```mermaid
erDiagram
  profiles ||--o{ trips : drives
  buggies ||--o{ trips : has
  trips ||--o{ charging_sessions : starts
  buggies ||--o{ incidents : has
  incidents ||--o{ expenses : costs
  trips ||--o{ photos : has
  incidents ||--o{ photos : has
  stops ||--o{ ride_requests : at
  profiles ||--o{ ride_requests : creates
  alerts ||--o{ alert_reads : read_by
```
Also: `app_settings`; `alerts` links optionally to buggy, trip, session, incident, ride.
Views: `buggy_overview`, `dashboard_counts`, `trip_log`, `buggy_expense_totals`, `photo_stats`.

## Integrity: good
Primary and foreign keys throughout; one open trip per buggy and per driver and one open charge per buggy (partial unique indexes); checks on battery %, km order, time order, passengers, note length, one photo parent.

## Triggers and jobs
`on_auth_user_created`; status refresh on trips/charging/incidents; incident before/alert triggers. Cron: `cagri-dagitim` (every minute), `buggy-uyarilari` (every 15 min). 6,919 recorded runs, all succeeded.

## Findings
| ID | Severity | Finding |
|---|---|---|
| D1 | High | **The schema cannot be rebuilt from Git.** Only `schema-adim15-guvenlik.sql` is committed. Supabase lists 6 migrations, beginning with `alert_reads`; the base schema is in neither. |
| D2 | High ⚠️ | No verified backup. Project notes say the free plan has no automatic backups; plan not confirmed here. No restore has been rehearsed. |
| D3 | High | No upper limit on km. `start_trip` refuses a start below the last end km, and the app offers no way to edit a completed trip, so one typo (e.g. 66510 for 6651) blocks that buggy until someone edits the database. |
| D4 | High | NULL role passes guards (see SECURITY S1). |
| D5 | Medium | No separate development database; schema changes would go straight to production. |
| D6 | Low | 3 of 16 stored files have no `photos` row (removed in the form, abandoned form, or unreported insert error). The app has no way to clean them. |
| D7 | Low | `cron.job_run_details` is never purged (about 1,500 rows/day; 1.2 MB now). |
| D8 | Low | 18 foreign keys without indexes; 8 RLS policies re-evaluate `auth.uid()` per row; duplicate permissive SELECT policy on `stops`; `photos_created` unused (advisors). |
| D9 | Low | `battery` is nullable for direct `end_trip` calls; `p_notes` overwrites notes; `close_reason='supervisor'` is never set. |

## Query efficiency (measured, `pg_stat_statements`)
| Query | Calls | Mean |
|---|---|---|
| `generate_alerts` | 1,766 | 16.6 ms |
| `dispatch_pending` | 5,153 | 12.1 ms |
| `buggy_overview` | 2,556 | 3.0 ms |
| Auth user lookup | 31,352 | 0.1 ms |

No expensive application query and no N+1 loop found. Database size 14 MB; photos 3.5 MB. Data volume is tiny (12 trips), so nothing here predicts behaviour under load.
`dispatch_ride` loops over waiting rides with a sub-query per driver: theoretical only at this size.

## Storage growth (assumption-based)
Average stored photo is about 0.22 MB. At 60 hand-overs a day with one photo each, 60 days is about 0.8 GB against a free-tier allowance of about 1 GB ⚠️. Cleanup is manual.
