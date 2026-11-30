# Testing strategy

## What runs today
| Command | What it covers |
|---|---|
| `npm run lint` | ESLint (also the code quality check) |
| `npm run typecheck` | Next route types and strict TypeScript |
| `npm test` | Unit tests: photo upload validation, formatting, ride helpers |
| `npm run build` | Production build |
| `npm run test:smoke` | Built app against a fake Supabase: signed-out redirects, login form, no service role key in browser files |

Tests use Node's built-in runner (Node 22.18 or newer, no extra packages). They live in `tests/`.

`test:smoke` needs a build made with `NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321` and any dummy `NEXT_PUBLIC_SUPABASE_ANON_KEY`. It uses ports 54321 and 3123. Never point tests at the production project.

## Not covered yet
| Type | Why | Needs |
|---|---|---|
| Database integration (RPCs, constraints, business rules) | No test database; schema not in Git | R05, then R15 |
| Authorization and RLS per role | Same | R05, R15 |
| Successful login, role routing | Needs real accounts in a test project | R15 |
| Server Action validation | Validators are private inside `actions.ts` files | Move to `lib/`; auth code needs approval |
| API tests | The app has no API routes | Nothing |
| Browser tests of user workflows | Need a test database | R15 |

The unit tests do not prove any business rule that is enforced in the database.

## Playwright
Worth adding once a non-production database exists. It is a new dev dependency, so it needs approval. Order of journeys:
1. Login, and each role lands on its own screen.
2. Driver takes a buggy, then returns it; start km below last end km is refused.
3. Taking a buggy held by someone else closes the old trip and raises an alert.
4. Ride request: create, accept, complete.
5. Fault report with a photo.
6. A driver cannot open supervisor or admin pages.

## Regression rule
Every bug fix adds a test that fails without the fix, where the code can be reached by a test. Known bugs are marked `test.todo` (currently R07, time zone).
