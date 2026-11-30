# Release process

1. Work on a branch from `development`; open a pull request into `development`.
2. Both CI checks green. Review the diff and the Vercel preview. The preview may use the production Supabase project (not verified): do not create test records there.
3. Merge into `development`.
4. To release, open a pull request from `development` into `main`. List the changes, any database step, and the rollback plan.
5. A person with authority approves and merges. AI agents never merge to `main`.
6. Vercel deploys. Check that the deployment succeeded, then follow `PRODUCTION_DEPLOYMENT.md`.

## Database changes
Not part of this pipeline. They need explicit approval, a verified backup (R04) and a written undo step. Prefer changes that work with both the old and the new app version, and apply them before the code that needs them.

## Urgent fixes
Same path with a smaller diff. If production is broken, roll back first, then fix.
