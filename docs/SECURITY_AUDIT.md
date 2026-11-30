# Security Audit

29–30 November 2026. Static review, live catalogue queries, read-only role impersonation, and local server tests against a mock Supabase. No production writes, no attacks on production.
✅ verified · ⚠️ inferred or not checkable. No secrets are included.

## Findings

### Critical
None found.

### High
**S1 – Deactivated accounts pass some role checks ✅ (logic) / not exercised with a write**
`create_ride`, `accept_ride`, `decline_ride` test `app_role() not in (...)` or `<> 'driver'`. For an inactive user `app_role()` is NULL, the test is NULL, and the `raise` is skipped (confirmed by read-only query as the inactive user). The one inactive account (old test driver) is **not banned** in Auth, so anyone who knows its PIN can sign in to the API and create ride requests. `accept_ride` also needs an open trip. `cancel_ride`, `pickup_ride`, `complete_ride` have no active-account check. `setActive` ignores errors from the Auth ban.
Fix: (a) now, manually: ban or delete that account; (b) migration: `coalesce(app_role() in (...), false)` and active checks; (c) report ban failures.

**S2 – Public sign-up may be open ⚠️**
The setting could not be read. `handle_new_user` gives a new Auth user role `driver`, and `profiles.is_active` defaults to true. If sign-up is open, an outsider could become an active driver. Fix: disable "Allow new users to sign up" in Supabase Auth; consider creating profiles inactive by default.

**S3 – 6-digit driver PIN, guessable usernames ⚠️**
No application lock-out ✅. Supabase rate limits not checked. Leaked-password protection is off ✅ (advisor; may need a paid plan). Fix: review Auth rate limits, add per-username back-off, consider 8 digits.

### Medium
**S4 – Open redirect after login ✅**
`safeNext()` in `app/giris/actions.ts` accepts `/<TAB>/host`. Local test: the login action answered 303 with `Location: /\t/evil.example`. URL parsers drop the tab, giving `https://evil.example/` (confirmed with the WHATWG parser; not tried in a phone browser). Fix: resolve with `new URL()` and require the same origin.

**S5 – No security headers ✅ (local production build)**
No CSP, `frame-ancestors`/X-Frame-Options, `X-Content-Type-Options`, Referrer-Policy or Permissions-Policy; `X-Powered-By` is sent. Vercel's own additions were not observed.

**S6 – New tables are open to `anon` by default ✅**
Default privileges grant `anon` full table rights on new `public` tables. Existing tables have them revoked. A future table created without RLS would be public. Fix: `alter default privileges ... revoke` (migration).

### Low
- **S7** `incidents_insert` does not check `trip_id`: a driver can attach a report to another driver's trip through the API ✅.
- **S8** `trips_staff_update` and `expenses_staff_all` let supervisors change or delete without an audit trail ✅.
- **S9** An inactive user with a live token can still read their own profile row and own records ✅.
- **S10** Photo content is not inspected server-side; the bucket does restrict to `image/jpeg`, 2 MiB ✅.
- **S11** One service-role action (`resetSecret`) takes the user id from the client; it is admin-only and blocks admin targets ✅.

### Informational
- Any driver may mark a buggy unusable when reporting, and may take over another driver's buggy (raises an alert). Both look intentional.
- Advisor lists 18 `SECURITY DEFINER` functions callable by signed-in users. Bodies were read; the exceptions are in S1.

## Checked and OK
| Area | Result |
|---|---|
| RLS enabled on all 12 tables; views use `security_invoker` | ✅ |
| Data isolation, active driver (read-only impersonation): other profiles, trips, incidents, photos, expenses, alerts, charging = 0 rows | ✅ (few rows exist, so partly weak evidence; reception has no account and was not tested) |
| `anon`: no table grants, no function execute | ✅ |
| Service-role key only in `server-only` module; not in client bundle | ✅ |
| Secret scan of tree (detect-secrets) and pattern search of fetched history | ✅ no hits |
| `npm audit`, production and development | ✅ 0 vulnerabilities |
| SQL injection: client library and typed RPC parameters | ✅ none found |
| XSS: one `dangerouslySetInnerHTML` (generated QR SVG) | ✅ acceptable |
| Protected routes redirect signed-out visitors | ✅ local test |
| CSRF: Server Actions' origin check (framework) | ⚠️ not tested |

## Not tested
Write attempts through the real API per role, Auth settings, token lifetime, Vercel settings and logs, penetration testing.

## Personal data (not legal advice)
The hotel is in North Cyprus, so the relevant law appears to be the TRNC Personal Data Protection Law 89/2007, not Turkey's KVKK as the 28 November report assumed. Data is hosted in the EU (Paris). Staff activity records and free-text ride notes (the placeholder suggests a room number) need a notice, retention periods and a lawyer's check.
