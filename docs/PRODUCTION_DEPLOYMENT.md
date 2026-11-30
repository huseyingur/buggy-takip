# Production deployment

Vercel builds and deploys from GitHub. There is no other deploy pipeline; do not add one.

## Current blocker (R01)
The Vercel check for the latest `development` merge reports "Deployment was blocked", and the earlier `main` merge `a3f6110` was blocked too. The recorded cause for `a3f6110` is that the commit author lacks access to the Vercel project. Until this is fixed, do not assume a merge reaches production.

## Environment variables (set in Vercel)
| Name | Visibility |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Browser |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser |
| `SUPABASE_SERVICE_ROLE_KEY` | Server only. Never add the `NEXT_PUBLIC_` prefix. |

Changing them needs approval.

## Before release
- CI green on the release pull request.
- Database backup verified if the release touches data (R04).
- Chosen time outside peak operation.

## After release
- The Vercel deployment shows success for the merged commit.
- Login page loads; a signed-out visit to `/panel` goes to login.
- One account per role can sign in and sees its own screen.
- Check Vercel and Supabase logs for new errors.

## Rollback
In Vercel, use Instant Rollback on the production deployment. On the Hobby plan only the immediately previous production deployment is eligible. After a rollback, new pushes to `main` do not go live until the rollback is undone or a deployment is promoted. Rollback does not undo database changes.

Then revert the faulty change through a pull request.
