# Improvement Roadmap

Complexity: S under 2 h · M half to one day · L more than one day (estimates). 🔒 = needs your approval before it is done.

| # | Finding | Severity | Business impact | Technical impact | Solution | Cx | Depends on |
|---|---|---|---|---|---|---|---|
| **Wave 0 – you, in dashboards (today)** |
| R01 | Merge commit `a3f6110` blocked by Vercel: author `huseyingur` lacks project access | High | Approved redesign probably not live; future merges blocked too | Production differs from `main` | Redeploy by an account with access, or fix the Git account link; on Hobby only the owner's commits deploy, on Pro members 🔒 | S | – |
| R02 | Inactive test account not banned (S1) | High | Fake ride calls possible | NULL guard bypass | Ban or delete it 🔒 | S | – |
| R03 | Sign-up setting and rate limits unverified (S2, S3) | High | Outsider access | – | Disable sign-up, review limits 🔒 | S | – |
| R04 | No verified backup (D2) | High | Permanent data loss | – | Check plan; export schema and data before any migration | M | – |
| **Wave 1 – safety net** |
| R05 | Schema not in Git (D1) | High | Cannot recover or review | No test database possible | Dump into `supabase/migrations/` | M | DB access |
| R06 | No CI, no tests (Q3). Partly done: CI and first unit and smoke tests; database tests wait for R15 | Medium | Regressions reach users | – | GitHub Actions: lint, types, build, audit, secret scan; unit tests with Node's built-in runner or Vitest 🔒 (dev dependency) | M | – |
| **Wave 2 – correctness fixes** |
| R07 | Wrong time zone (X1). Fix in pull request, not yet released | High | Wrong times in records and reports | 6 hard-coded places | One constant `Asia/Famagusta`, DST-aware day range, tests | S | R06 |
| R08 | Ignored write errors (Q1). Write errors fixed in pull request; ignored read errors in pages still open | High | Work believed saved is lost | Silent failures | Check every result, show Turkish message, log | M | R06 |
| R09 | NULL role guards (S1) | High | As R02 for any future deactivation | – | Migration 🔒 | S | R04, R05 |
| R10 | Km typo blocks buggy (D3) | High | Buggy unusable in the app | – | Upper bound on km jump; supervisor correction screen 🔒 (migration) | M | R05 |
| R11 | Open redirect (S4) | Medium | Phishing | – | Same-origin check; auth change 🔒 | S | R06 |
| R12 | Security headers (S5) | Medium | Clickjacking | – | `headers()` in `next.config.ts`; CSP in report-only first 🔒 (config) | S | – |
| R13 | Default `anon` grants (S6) | Medium | Future data leak | – | Revoke default privileges 🔒 | S | R05 |
| **Wave 3 – operations** |
| R14 | No logging/monitoring (Q4) | Medium | Faults found by complaints | – | Server logs first; hosted service optional (compare free-tier terms) | S–M | R08 |
| R15 | No dev database (D5) | Medium | Experiments on production | – | Local Supabase CLI (free, needs Docker) or second free project; paid branching optional | M | R05 |
| R16 | No background notification (X2) | High | Missed guests | New service worker, subscriptions table | Web Push (new dependency 🔒) | L | R15 |
| R17 | Charge default, confirmations, offline notice (X4, X5, X7) | Medium | Bad data, accidents | – | Small UI changes (approval of look) | M | – |
| R18 | PIN protection (S3) | High | Account takeover | – | Back-off; longer PIN 🔒 (auth) | M | R15 |
| R19 | Hosting terms: Hobby is for non-commercial use ⚠️ | Medium | Service interruption | Also ties to R01 | Pro (paid, per member; check current price) or another arrangement 🔒 | S | – |
| R20 | Data protection notice and retention (TRNC 89/2007) | Medium | Legal exposure | – | With HR/lawyer | M | – |
| **Wave 4 – tidy-up** |
| R21 | Accessibility (A1–A4) | Low | Usability | – | Contrast, labels, focus | S | – |
| R22 | Indexes, RLS tuning, cron log purge, orphan files (D6–D8) | Low | Future cost | – | Migrations 🔒 | M | R05 |
| R23 | Dead code, README, `.env.example`, DB types, duplication (Q5–Q8) | Low | Slower changes | – | Small PRs; deletions 🔒 | M | R06 |
| R24 | Audit trail (S8) | Low | Disputes unprovable | – | `audit_log` table 🔒 | M | R05 |

Priority is the order of the rows.

**Decide before printing QR labels:** the permanent domain.

## Phase 2 and 3 constraints found
- **Branch protection and rulesets are unavailable** for this private repository on the current GitHub plan (API returned 403, "Upgrade to GitHub Pro"). Options: GitHub Pro (paid), or rely on PR discipline plus CI status.
- GitHub access from this session: push and admin shown; no Actions workflows exist; deployments API not readable.
- Supabase connector in this session can read and write production. For routine agent work use a read-only, single-project MCP configuration.
- Not available here: Vercel dashboard, Supabase Auth settings, the live site.
- Branches: `main`, and the merged `tasarim/renkli-arayuz`. No `development` branch.

## Corrections to the 28 November report
Photo bucket limits **are** set (2 MiB, JPEG). Battery % checks **do** exist. Photos **are** resized before upload. `lang="tr"` is set. Schema SQL files are **not** all in the repository. The time-zone error and NULL-role bypass were missed.
