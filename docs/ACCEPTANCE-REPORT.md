# Acceptance report

Phase 4: validation for the private NMRC stakeholder presentation. Date of testing: 9 December 2026.

This report separates what was run and passed from what was not tested. Nothing here is reported as passing unless the
command or script was run and finished successfully.

## Summary

| Check | Result |
| --- | --- |
| `npm run typecheck` | Passed |
| `npm test` | Passed: 86 tests in 6 files |
| `npm run build` (production) | Passed. Contains no sample listings, sample data sets, review desk or demonstration accounts |
| `npm run build:sample` (presentation) | Passed. Contains all of them |
| Browser checks on the presentation build | Passed, after the fixes listed below |

Presentation readiness: **ready for a private local demonstration**, with the limits in "Remaining issues" and
"Not tested".

## How it was tested

Browser checks are Playwright scripts driving Microsoft Edge (Chromium) against `npm run preview` of the presentation
build. They are not part of the repository's test command, so they are not repeated by `npm test`. Their results are the
evidence below. Unit and service tests are in `src/**/*.test.ts` and run with `npm test`.

| Script | Covers | Result |
| --- | --- | --- |
| Route crawl | Every internal link from the homepage (48 routes), anchors, downloadable file, invalid addresses, protected addresses, Back, Forward, refresh | Passed |
| Overflow check | 16 key pages at 1920, 1440, 1366, 768, 390 and 320 px | Passed after fixes |
| Buyer journey | Homepage calculator, budget carried into search, Buy/Rent, filters, empty and junk-URL results, property page, gallery, checks, price carried into repayment calculator, buyer registration (valid and invalid), enquiry, sign out, wrong password, sign in again, persistence, buyer blocked from seller pages | Passed |
| Seller journey | Registration, verification form, review desk verification, five-step listing form, draft and resume, submit, request for information, reply, approve, publish, public search, enquiry, reply, availability change, sold property leaving search, another user blocked from a conversation; overflow check at 320, 768, 1024 and 1440 px; accessibility scan (axe) at 320 and 1440 px on each page visited | Passed |
| Demonstration accounts | Four accounts sign in on a first visit with empty browser storage; buyer sees one replied and one unanswered enquiry; agent answers one | Passed |
| Data page flow | AHCN dataset: tabs, summaries, tooltip, keyboard, compare both, show all, state filter incl. a state with no figure, expand, three downloads, table search, sort, paging, About view | Passed |
| Calculator probe | Homepage and Housing finance calculators with 0, negative, text, `1e30`, 23-digit, decimal, empty and spaced input; repayment with deposit larger than price; the two calculators give identical results for the same input | Passed |
| Cross-tab and persistence | A change saved in one tab shows in another without a reload; data survives closing and reopening the browser | Passed |
| Network | No request to any other host while visiting 20 pages; no failed requests | Passed |

## Requirements coverage

Against `HMIP PROPERTY LISTING MODULE FRS.docx` (section numbers from the document):

| FRS | Status |
| --- | --- |
| 2.1 to 2.4 Public catalogue, filters, details, access to accounts | Implemented and tested |
| 3.2, 4, 5 Buyer and seller portals (registration, verification, listing form with drafts, document upload, enquiries, replies, availability) | Implemented and tested |
| 6.1 Seller verification kept separate from property checks | Implemented and tested |
| 6.2 Property statuses; no "Verified property" label | Implemented. The four checks are in `domain/listing.ts`. Publication is a separate state |
| 6.3 and 12 Registry checks | Not assumed. "Registry confirmation obtained" is never set by the app |
| 7, 9 Administrative review, publication and audit | Simulated by the local review desk (`/local-review`), by decision. The admin portal is outside this stage |
| 8 Documents never public | Implemented. A test confirms no document link in the public property page |
| 10 Issue reporting | Implemented (report form on the property page; the review desk lists open reports) |
| Enquiry status in both dashboards (4.4) | Verified: "Replied" and "Awaiting reply" |
| Changes to published listings return to review (5.5) | Covered by service tests |

Intentionally deferred until stakeholders approve: the admin portal screens (FRS 7 and 11.4), registry integration,
saved searches and alerts, paid promotion, on-site photo verification.

## Data validation

- The AHCN workbook was re-imported and compared with the stored data: the stored data matches a fresh import exactly.
- Completed homes: 15 states reported a number, 15 reported none, 6 gave no figure. Total 2,523.
- Homes under construction: 15 reported a number, 12 reported none, 9 gave no figure. Total 4,952.
- The two measures are handled independently. Missing figures are labelled and are never drawn or counted as zero.
- The Federal Capital Territory is not in the workbook, and the dataset says so.
- Downloads: the current view (16 states when comparing both), the full dataset (72 records plus a header row) and the
  original workbook all download and open.
- Illustrative data sets carry a line saying they are illustrative and are never attributed to an institution.

## Issues found and corrected in this phase

1. **Horizontal overflow on Explore housing data and Compare property prices** at 390 and 320 px, from toolbar selects.
   Fixed in `app.css`.
2. **Invalid nested paragraphs** in the chart panel source line (a React warning on Explore housing data). Fixed in
   `ChartPanel.tsx`.
3. **Selected marker misplaced** on the three-way "Homes completed / under construction / Compare both" control in the
   Explore toolbar. The control now keeps its size and re-measures when it changes size.
4. **Layout shifts**: text reflowing when the font loaded (the main font is now preloaded in the build), the footer
   jumping when data loaded (the page body is held open while loading), and the page moving sideways when a scrollbar
   appeared (the scrollbar is now always present).
5. **The review desk and sample data were missing from a built presentation**, and a first version of the fix leaked
   them into the plain production build. The flag is now a build-time constant (`__DEMO__`), checked by searching both
   builds for sample strings.
6. **No demonstration account could sign in.** Four demonstration accounts and two conversations now exist from the
   first visit.
7. **Homepage overlap when no listings exist** (found on the hosted preview): the next section had no space for the
   stat panel and the panel covered its heading. Fixed.
8. **The hosted preview showed no properties**, because it was built with `npm run build`. `vercel.json` now builds the
   presentation build and serves `index.html` for every address.

Regression tests added: five for unusual input in `domain/domain.test.ts` and five for the demonstration accounts in
`services/demo.test.ts`.

## Browser and device coverage

- Browser: Microsoft Edge (Chromium), headless, Windows. No other browser was used.
- Widths: horizontal overflow measured on 16 pages at 1920, 1440, 1366, 768, 390 and 320 px. Screenshots were viewed at
  1440, 1024, 390 and 320 px on the pages changed in this phase and earlier phases. Not every page was viewed at every
  width.
- No physical phone or tablet was used. 390 and 320 px are browser windows.

## Accessibility

Checked: an automated axe scan at 320 and 1440 px on each page of the seller journey (run with reduced motion); labels and error focus on the registration form (first invalid field receives focus); keyboard use of the chart
rows (arrow keys), tabs, segmented controls and the select list; visible focus on the controls tested; reduced motion
(the journey scripts run with it on, and content is present without animation).

Not done: a screen reader test, Windows high-contrast mode, a manual contrast measurement of every colour pair, and a
keyboard pass over every page. Automated results are not treated as proof of accessibility.

## Performance observations

- Presentation build: main script 579 kB (about 170 kB compressed) in one file, which exceeds Vite's 500 kB advice;
  stylesheet 316 kB (about 38 kB compressed); the review desk and illustrative data load as separate files.
- First load of the homepage: DOMContentLoaded under 150 ms locally. No layout shift on the homepage or catalogue after
  the fixes above.
- Images were not recompressed. Some partner logos are large for their size (for example the National Population
  Commission logo is 427 kB).
- No external fonts, scripts or images. Photo credit and source links open outside websites only when selected.

## Remaining issues

- One script run crashed the browser tab during the calculator probe on the Housing finance page. It did not recur in
  isolation, in a full rerun with a corrected script, or in memory checks. Treated as a test-harness problem, not as an
  application defect, but it was not explained.
- One large script bundle; no route-based code splitting. Acceptable for a local demonstration.
- Partner logos were taken from the earlier HMIP build. Names and permission to display them need NMRC confirmation.
- The hosted preview contains the review desk and demonstration accounts by choice. See the demonstration guide.
- Local storage is not secure and not shared between computers (see PRODUCTION-READINESS.md).

## Not tested

Firefox, Safari, mobile browsers, real devices, screen readers, the demonstration on a machine with no internet access
(only "no outside requests" was confirmed), long-running sessions, very large amounts of local data, and the hosted
Vercel build itself (the same build command was run locally).
