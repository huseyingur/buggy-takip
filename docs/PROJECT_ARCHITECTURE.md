# Project Architecture — Buggy Takip

Audited 29–30 November 2026 at commit `a3f6110` (`main`). Read-only: no code, data or settings changed.

Internal Turkish-language PWA for Grand Sapphire Resort & Casino (İskele, North Cyprus): buggy hand-over, km, charge, faults, expenses and ride requests.

## Diagram

```mermaid
flowchart LR
  U["Phones / PCs<br/>driver, reception, supervisor, admin"]
  subgraph Vercel["Vercel (GitHub integration)"]
    P["proxy.ts<br/>session check on each request"]
    S["Server Components<br/>(reads)"]
    A["Server Actions<br/>(writes)"]
  end
  subgraph Supabase["Supabase (eu-west-3, Postgres 17)"]
    AU["Auth"]
    DB[("12 tables + 5 views<br/>RLS on all tables")]
    RPC["SECURITY DEFINER functions"]
    ST["Storage: buggy-photos (private)"]
    CR["pg_cron<br/>dispatch every 1 min, alerts every 15 min"]
  end
  U --> P --> S & A
  P --> AU
  S -- user JWT --> DB & RPC
  A -- user JWT --> DB & RPC
  A -- "service role (admin only: users, photo cleanup)" --> AU & DB & ST
  U -- "direct photo upload, user JWT" --> ST
  CR --> RPC --> DB
```

## Stack (installed versions)
Next.js 16.4.6 (App Router, Turbopack) · React 19.3.0 · TypeScript 5.9.3 (strict) · Tailwind 4.3.3 · @supabase/ssr 0.12.7 · supabase-js 2.119.1 · jsQR · qrcode · Node 22 used for checks. About 5,000 lines of TS/TSX. Package manager: npm.

## Layout
| Path | Content |
|---|---|
| `app/giris` | Login (username → `name@buggy.local`) |
| `app/sofor` | Driver: list, take, return, scan, report fault, rides |
| `app/cagri` | Reception ride requests |
| `app/panel` | Supervisor/admin: board, faults, calls, history; admin: buggies/QR, storage, ride settings, users |
| `app/b/[code]` | QR target |
| `components/`, `lib/` | UI parts; auth, formatting, Supabase clients, photos |
| `proxy.ts` | Session refresh and login redirect |
| `src/` | **Unused** old copy of three files |

## Backend and data access
- No API route handlers; all writes are Server Actions. Each action calls `requireRole()` (`lib/auth.ts`), and RLS/RPC checks apply again in the database.
- Three Supabase clients: browser (photo upload), server (user session), admin (service role, `server-only`).
- No Edge Functions, no Supabase branches.

## Configuration and deployment
- Environment variables: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (server only). No `.env.example`.
- `next.config.ts`: only the Tailwind Turbopack loader.
- Vercel deploys from GitHub (team `gsr21`). No GitHub Actions, no tests.
- Third parties: Supabase, Vercel, Google Fonts (fetched at build time).

## What exists / what is missing
| Exists | Missing |
|---|---|
| RLS everywhere, role checks, private bucket with size/type limit, loading/error/404 screens, shared CSS components | Tests, CI, monitoring, full schema in Git, migrations folder, dev database, backup routine, security headers |
