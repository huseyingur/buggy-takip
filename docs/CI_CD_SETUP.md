# CI/CD setup

## Pipeline
`.github/workflows/ci.yml` runs on every pull request into `development` or `main`, and on every push to `main`.

| Job (check name) | Steps |
|---|---|
| Lint, types, tests, build | `npm ci`, lint, typecheck, unit tests, build, smoke tests |
| Dependency and secret scan | `npm audit --audit-level=high`, gitleaks over the full history |

- No secrets are configured or needed. The Supabase values in the workflow are placeholders.
- The workflow token is read-only. Actions are pinned to commit SHAs; gitleaks is pinned and checksum-verified.
- A failure shows as a red check on the pull request, with the log under the Actions tab.
- Moderate and low audit findings do not fail the job; review them with `npm audit`.

## Deployment
CI does not deploy. Vercel's GitHub integration does. **Vercel deploys `main` independently of this workflow**, so a red check does not stop a release. Only the merge rules below do.

## Branch protection
Not configured. On 30 Nov 2026 the GitHub API refused branch protection and rulesets for this private repository: "Upgrade to GitHub Pro or make this repository public".

Options:
- **GitHub Pro** (paid; check the current price): enables protected branches on a private repository.
- **Stay on Free** (no cost): the rules below are followed by hand.
- Making the repository public is **not** recommended for an internal operations app.

Recommended rules for `main` and `development`:
- Require a pull request; no direct pushes.
- Require both checks above, on an up-to-date branch.
- Block force pushes and deletion.
- `main`: one approving review, if a second reviewer exists (an author cannot approve their own pull request).

## Cost
GitHub Free includes 2,000 Actions minutes a month for private repositories (Pro: 3,000). Check usage under Settings, Billing.

## Maintenance
Update the pinned SHAs and the gitleaks version and checksum a few times a year, by pull request.
