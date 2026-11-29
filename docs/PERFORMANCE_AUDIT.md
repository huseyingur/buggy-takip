# Performance Audit

## Measured
**Production build** (copy with Google Fonts removed, because the audit sandbox cannot reach them): succeeds; all pages dynamic except manifest and 404.

First-load JavaScript (gzip computed from build chunks):
| Route | Raw | Gzip |
|---|---|---|
| `/sofor`, `/sofor/al/[id]`, `/sofor/ariza` | ~750 KB | ~217 KB |
| `/sofor/tara` | 611 KB | 192 KB |
| `/panel/*`, `/cagri` | ~485 KB | ~147 KB |
| `/giris` | 472 KB | 142 KB |

Database mean times are 17 ms or less (see DATABASE_AUDIT). **No measured performance problem.**

## Theoretical risks
| ID | Severity | Risk | Option |
|---|---|---|---|
| P1 | Low | Full `router.refresh()` every 8–10 s on driver, reception and call screens; each runs the proxy auth check plus page queries. Costs mobile data and function invocations. | Supabase Realtime, or poll only a small "changed" value |
| P2 | Low | Driver pages are about 70 KB gzip heavier, probably the browser Supabase client used for photo upload (not confirmed by bundle analysis) | Load on first photo |
| P3 | Low | `getUser()` runs in the proxy and again in each page/action | Keep for safety; revisit only if latency is measured |
| P4 | Low | Vercel function region not checked; database is in Paris. A distant region would add latency to every query | Check Vercel → Settings → Functions |
| P5 | Info | Photos shown with `<img>`; they are already resized to 1280 px before upload. History can sign URLs for many photos at once | Paginate if it grows |
| P6 | Info | History and incident lists cap at 200 rows, ride list at 300; no pagination | |

Rendering: Server Components by default, client components only for forms, menu, scanner, alerts. No caching, which suits live data.

## Not measured
Core Web Vitals, real-device speed, API latency on Vercel, concurrent load. Vercel Speed Insights or a Lighthouse run on the live site would fill this gap (check plan limits first).
