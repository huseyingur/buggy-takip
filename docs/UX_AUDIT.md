# UI/UX Audit

From code and computed contrast. **Not tested on real phones, with a screen reader, or on the live site.** No redesign is proposed. Note: the 29 November colour redesign is merged but its production deployment was blocked (see roadmap R01).

## Findings
| ID | Severity | Finding |
|---|---|---|
| X1 | High | **Times are likely one hour ahead in winter.** The app formats in Istanbul time (UTC+3); North Cyprus is on UTC+2 now. Also affects the "today" filter and expense default date. |
| X2 | High | Drivers get no alert when the phone is locked or the app is in the background. |
| X3 | High | Failed actions look successful (CODE_QUALITY Q1). |
| X4 | Medium | "Remove from charge" pre-fills 100%. One tap records a value nobody read. |
| X5 | Medium | No confirmation for delete expense, deactivate user, cancel ride (only photo cleanup asks). |
| X6 | Medium | A wrong km cannot be corrected in the app (DATABASE D3). |
| X7 | Medium | No offline/weak-signal message or retry. A typed form may be lost. |
| X8 | Low | Staff buttons such as incident status give no pending state. |
| X9 | Low | Sound must be enabled by tapping again after each fresh page load. |
| X10 | Low | History filters by driver full name; two identical names would merge. |

## Accessibility (partial, WCAG 2.2 AA)
Good: `lang="tr"`, skip link, visible focus, reduced-motion, mostly 44 px targets, labelled main forms.
| ID | Finding |
|---|---|
| A1 | Placeholder text contrast 2.63:1; grey counters on the page background 2.32:1 (computed; 4.5:1 needed) |
| A2 | The three history filters and the buggy-type select have no label |
| A3 | Auto-refresh cannot be paused |
| A4 | Closed mobile drawer stays in the DOM with `aria-hidden` but its links look still focusable; open drawer has no focus trap ⚠️ |

## Workflows, states, mobile
Driver flow (scan or pick → km, charge → return) is short. Loading, error, 404 and several empty states exist. Forms use numeric keyboards and server validation with Turkish messages. Camera capture opens the rear camera; choosing an existing photo may not be offered on some phones ⚠️.
