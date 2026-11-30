<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Buggy Takip — rules for AI coding agents

Internal Turkish-language PWA for Grand Sapphire (North Cyprus): buggy hand-over, charge, faults, expenses, ride requests. It is used in operations: treat `main` and the Supabase project as **production**.

## Read first
- `docs/PROJECT_ARCHITECTURE.md`, `docs/DEVELOPMENT_WORKFLOW.md`, `docs/AI_AGENT_GUIDELINES.md`, `docs/BRANCHING_STRATEGY.md`
- Open problems and priority: `docs/IMPROVEMENT_ROADMAP.md`

## Never without explicit human approval
Database writes or migrations · RLS, grants or database functions · authentication or session code (`proxy.ts`, `lib/auth.ts`, `app/giris/`) · dependency additions or upgrades · environment variables or `next.config.ts` · merging to `main` or any deploy · deleting files, data or branches.

## Always
- Branch from `development`; open a pull request into `development`. Never commit to `main`.
- Keep the stack: Next.js, Tailwind, Supabase, Vercel, npm.
- Never print, commit or paste secrets. `SUPABASE_SERVICE_ROLE_KEY` stays server-side.
- Touch only what the task needs. Keep user-facing text in Turkish.
- Report each item as: implemented / tested / partially tested / not tested / needs manual setup.

## Architecture
- App Router. Reads in Server Components; writes in Server Actions (`actions.ts`). No API routes.
- `proxy.ts` replaces middleware. `src/` is an unused old copy: do not edit it.
- Supabase clients: `lib/supabase/server.ts` (user session, RLS applies), `client.ts` (browser, photo upload), `admin.ts` (service role, bypasses RLS; only after `requireRole(["admin"])`).
- Roles: `admin`, `supervisor`, `driver`, `reception`.

## Coding standards
- TypeScript strict; no `any` or `@ts-ignore`.
- Every Server Action: `requireRole()` first, validate all input, **check every `error`** and tell the user.
- Reuse the classes in `app/globals.css` (`card`, `btn`, `input`, `notice`, `badge`, `empty`).
- Format dates through `lib/format.ts` (North Cyprus time, `TIME_ZONE`). Never hard-code a time zone or UTC offset.
- In SQL, role checks must handle NULL: `if not coalesce(app_role() in (...), false) then raise ...`.

## Business rules not to break
- A driver has at most one open trip; a buggy has at most one open trip and one open charge.
- Taking a buggy held by someone else closes the old trip and raises an alert.
- Start km may not be lower than the last end km.
- Buggy status priority: faulty-unusable > in use > charging > available.
- The pickup checklist is a reminder, not mandatory. Fault photos are never auto-deleted.

## Checks before a pull request
    npm ci
    npm run lint
    npm run typecheck
    npm test
    npm run build      # needs the public env vars and access to Google Fonts
    npm run test:smoke # needs a build with the dummy URL in docs/TESTING_STRATEGY.md
    npm audit
Automated tests are limited (see docs/TESTING_STRATEGY.md): no database, authorization or browser tests. Do not claim a behaviour is tested when it was not exercised.

## Deployment
Vercel deploys from GitHub. Agents do not run `vercel` commands and do not add a second deploy pipeline.
