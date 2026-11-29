# Branching Strategy

| Branch | Purpose | Merges from |
|---|---|---|
| `main` | Production (Vercel deploys it) | `development`, or `hotfix/*` |
| `development` | Integration (Vercel preview) | `feature/*`, `fix/*`, `docs/*` |
| `feature/*`, `fix/*`, `docs/*` | One task each, from `development` | – |
| `hotfix/*` | Urgent fix, from `main`; then merge back into `development` | – |

## Rules
- No direct commits or force pushes to `main` or `development`.
- Every change goes through a pull request.
- Release: pull request `development` → `main`, approved by the owner.
- Delete a feature branch after merge; never delete a branch holding unmerged work.

## Known limits
- GitHub branch protection is **not available** for this private repository on the current plan, so these rules rely on discipline. GitHub Pro (paid) would enforce them.
- Vercel blocked merge `a3f6110` because its author lacked project access (roadmap R01). Until fixed, merges made by that account will not deploy.
- Vercel previews may use the production Supabase project. Check the preview environment variables before testing write flows on a preview.
