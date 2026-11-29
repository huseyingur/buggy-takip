# Code Quality Audit

## Measured
| Check | Result |
|---|---|
| ESLint | 0 problems |
| `next typegen` + `tsc --noEmit` (strict) | passes |
| `any` / `@ts-ignore` | none found; 2 justified `eslint-disable` for `<img>` |
| Tests | none |
| Logging (`console.*`, error service) | none |
| Outdated | patch/minor: supabase-js, react, react-dom, tailwind, @types. Major available: TypeScript 7, ESLint 10, @types/node 26 — no need to take them now |

The codebase is small and readable, with consistent Turkish domain naming and useful comments.

## Findings
| ID | Severity | Finding |
|---|---|---|
| Q1 | High | **Write errors are ignored**: `markAlertsSeen`, `stopCharging`, `stopChargingByDriver`, `setIncidentStatus`, `setIncidentUnusable`, `deleteExpense`, `updateBuggy`, `setActive` (both calls), `setStopActive`, `cancelRide`, `savePhotos`, the alert update in `fixTrip`. The user sees no failure. Read errors in pages are likewise dropped, so a failed query looks like "no data". |
| Q2 | High | Time zone hard-coded as `Europe/Istanbul` / `+03:00` in 6 places (see UX X1). |
| Q3 | Medium | No tests. |
| Q4 | Medium | No logging or monitoring. |
| Q5 | Low | No generated database types; query results are cast by hand (`as`). |
| Q6 | Low | Duplication: `UUID_RE` ×5, `toInt` ×2, a second `formatTime` in `app/sofor/page.tsx`, `one()` helper repeated. |
| Q7 | Low | Dead files: `src/`, unused starter SVGs in `public/`, `resolveAlert` action. Deleting needs your approval. |
| Q8 | Low | `README.md` is the starter template; no `.env.example`. |
| Q9 | Low | Raw database error text is shown to users in several actions. |
| Q10 | Low | Large page files (`sofor/page.tsx` 290 lines, `panel/page.tsx` 283). |

## Maintainability and scale
Fine for ~20 buggies and ~10 drivers. The main limit is not size but safety of change: no tests, no CI, no dev database.

## Dependencies
All 8 runtime dependencies have an obvious use in the app; no unused one was identified (no dedicated unused-dependency tool was run).
