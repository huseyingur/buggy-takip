# Development Workflow

For every task:

| Step | Do | Output |
|---|---|---|
| 1. Requirement | Restate it and how you will know it works | Acceptance points |
| 2. Inspect | Read the related code, SQL and Next.js docs in `node_modules/next/dist/docs/` | – |
| 3. Scope | List affected screens, actions, tables, roles | File list |
| 4. Plan | Short plan; stop here if an approval gate applies | Approved plan |
| 5. Risks | Security (who may call this? NULL, inactive user?) and performance | Notes in PR |
| 6. Implement | Small change on a feature branch | Commits |
| 7. Test | Checks in `AGENTS.md`, plus exercise the changed flow | Results |
| 8. Review | Read the full diff; remove unrelated changes; no secrets | – |
| 9. Document | Update the affected docs and roadmap status | Doc changes |
| 10. Pull request | Into `development`, using the template below | PR |

## Pull request template
    What and why:
    Affected roles / screens / tables:
    Approval needed (and given by whom):
    Security and performance notes:
    Verification: implemented / tested / partially tested / not tested / manual setup
    Rollback:

## Local setup
1. `npm ci`
2. Create `.env.local` (never committed) with `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`.
3. `npm run dev`

**Warning:** there is no development database yet (roadmap R15). A local app pointed at the current project changes production data. Do not try out write flows against it.

## Database changes
Not until the schema is in Git (R05) and a backup exists (R04). After that: one SQL migration per change, tried on a non-production database, approved, then applied, with a rollback note.

## Automated checks
CI runs on every pull request. See `TESTING_STRATEGY.md`, `CI_CD_SETUP.md`, `RELEASE_PROCESS.md` and `PRODUCTION_DEPLOYMENT.md`.
