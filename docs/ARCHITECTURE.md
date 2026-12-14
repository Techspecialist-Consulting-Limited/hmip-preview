# Architecture

Single-page React app. No backend yet.

```
src/
  app/        shell, routes, navigation, identity, styles
  pages/      one file per route; account/ is the signed-in workspace, review/ the local review desk
  ui/         reusable components and hooks
  services/   data access and rule enforcement (the seam for a future API)
  domain/     pure types and rules: accounts, properties, listings, enquiries, loans
  data/       sourced reference data; data/market/ the published figures; data/dev/ invented data
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Homepage |
| `/homes`, `/homes/:id` | Catalogue and property details, enquiry and issue report |
| `/market` | Housing market overview |
| `/market/data` | Data explorer; `indicator`, `area`, `from`, `to` and `view` are kept in the address |
| `/market/prices` | Asking prices worked out from published listings |
| `/market/data-bank`, `…/:id` | Datasets, metadata and CSV downloads |
| `/finance`, `/directory`, `/resources`, `/about` | Information pages (`/calculators` redirects to `/finance`) |
| `/sell` | Seller entry point |
| `/register`, `/sign-in`, `/recover` | Accounts and password reset |
| `/account` | Seller overview; buyers go to their enquiries |
| `/account/properties`, `…/new`, `…/:id`, `…/:id/edit` | Seller properties and the five-stage form |
| `/account/verification` | Seller profile and verification |
| `/account/enquiries`, `…/:id` | Conversations, for buyers and sellers |
| `/account/settings` | Contact details and password |
| `/local-review` | **Development and presentation builds only.** Stands in for the Admin Portal |

## Data layer

`services/db.ts` is one versioned record set in `localStorage` (accounts, properties, enquiries, reports, audit,
outbox). Uploaded files are in IndexedDB (`services/fileStore.ts`). Every workflow reads the same records, and tabs
stay in step. Services check the signed-in account and ownership themselves; pages never pass a user id.

## Two kinds of numbers

- **Published figures** (`domain/indicators.ts`, `data/market/`): an indicator has a definition, notes, a source with
  its type and licence, and observations by area and period. Datasets group indicators; CSV files are built from them.
- **Asking prices** (`domain/prices.ts`): worked out from published listings each time. They share no types or files
  with published figures and are never attributed to an institution.

Asking price rules: one choice of sale or rent and one property type at a time; rent is per year, as sellers enter it;
properties under offer or under construction count, sold and rented ones do not (the same search as the catalogue, so
counts and links agree); a median or state comparison needs **5 listings**; below that only the count and the range show.

## States kept separately

| State | Where | Values | Set by |
| --- | --- | --- | --- |
| Seller verification | account | not submitted, submitted, more information, verified, rejected | reviewer |
| Submission review | property | draft, submitted, in review, more information, approved, rejected | seller sends; reviewer decides |
| Property checks | property | documents submitted, under review, review completed | submission and reviewer |
| Publication | property | unpublished, published, withdrawn, suspended, removed | reviewer; seller may withdraw |
| Availability | property | available, under offer, sold or let | seller |

Registry confirmation exists in the type and wording but nothing can set it: no registry process is agreed.

## Rules (enforced in services, covered by `services/workflow.test.ts`)

- Only a verified seller can create, change or submit a property.
- Publication needs a verified seller and an approved submission. Approval does not publish.
- The public reads only `publicListing()`: published, with a verified seller. Documents and seller identifiers are
  never copied into it. Sold and let properties leave search; an old link says what happened.
- A published listing keeps its approved snapshot. Any change except availability needs review before it shows.
- Withdrawing a seller's verification takes their listings offline.
- A withdrawn listing returns only if the seller sends it for review again.
- One account per email address. Enquiries are visible only to their buyer and seller.

## Using the review desk

The review desk is in `npm run dev` and in the presentation build (`npm run build:sample`, served with
`npm run preview`). Open `/local-review` in a second tab. It verifies sellers, reviews, approves, publishes, suspends
and removes properties, closes reports, shows password reset codes (the stand-in for email), resets the local data and
loads the demonstration accounts. It is not linked from the platform. A plain `npm run build` leaves it out, together
with all sample data (`__DEMO__` in `vite.config.ts` is false there). Steps for the presentation are in
[DEMO-GUIDE.md](DEMO-GUIDE.md).

## Data bank and datasets

- Two shapes of data share one catalogue (`services/dataService.ts`). Indicators (`domain/indicators.ts`) are
  area-by-year series. Record datasets (`domain/tables.ts`) are place, period, optional group and measures, and keep the
  status of each cell (reported, none, not available).
- `ui/TableExplorer.tsx` shows any record dataset: measure, group and year choices, place selection, chart or table,
  compare places or change over time, key figures, findings, source notes and downloads. Choices are in the address.
  Findings and downloads read the same rows as the chart and table.
- `pages/ResearchReport.tsx` builds a report from a dataset (`data/reports.ts`). Add a report by adding an entry.
- Replace illustrative data with approved data by adding a `TableDataset` to `data/market` and removing it from
  `data/dev/illustrative.ts`. Nothing in the interface changes.
- Not built from the legacy platform: its 46 datasets, Power BI reports and Housing Pulse. They need NMRC to supply or
  authorise the data. The data bank search, filters, sorting, comparison and downloads exist for them to use.

## Design deviations from the Nigerian Design System

- **Colour**: `--h-warm` (#f6f3ec, a warm neutral for report and card surfaces) is not an NDS token. All other colours use NDS tokens (`--h-forest` is brand-900, `--h-sage` mixes brand-50 with the canvas).
- **Buttons**: `.h-btn` (solid, ghost, light) is used for links styled as buttons on photographs and green bands, where the NDS button lacks the contrast. Forms use the NDS button.
- **Header**: a custom sticky header (`SiteHeader.tsx`) replaces the NDS `Header`, for dropdowns, a scroll-aware compact state, and a grouped mobile menu. It keeps NDS tokens, focus styles and keyboard behaviour (disclosure pattern with `aria-expanded`).
- **Footer**: a custom forest-green footer replaces the NDS `Footer` so it can carry the HMIP and NMRC logos and service links. Colours are NDS brand tokens.
- **Hero**: a dark green gradient over the hero photograph keeps white text at AA contrast. The photograph is a real photograph with credit.
- **Page heading band**: inner pages show their title and introduction on a full-width sage band (`.h-page > h1:first-child`).

## Decisions for NMRC

- **Buyer verification** (FRS 3.3, 7.1): no policy is agreed, so it blocks nothing. The desk can record it.
- **Seller evidence**: one supporting document, plus business name and registration number for agents and
  developers. No government identifier is asked for. The approved procedure may differ.
- **Property evidence**: at least one photograph and one document to submit.
- **Publication requirements**: currently verified seller plus approved submission. A listing can be published
  while its checks read "Under review". Decide whether completed checks should be required.
- **Review approach**: administrator-led (FRS 6.3, approach one) until a registry route is agreed.
- **Affordability assumption**: repayments of up to one third of monthly income, applied to every loan. The source
  describes it as a general NHF limit.
- **NHF deposit**: FMBN does not state one. The calculators use 10% and say so; NMRC or FMBN must confirm it.
- **Branding**: `src/app/identity.ts` holds the logos. The HMIP logo is the National Housing Data Center (NHDC) logo supplied by
  the client (a 1254 × 1254 px image, trimmed and reduced for the site; a vector file would be sharper). The NMRC logo is in the footer. The coat of arms
  and the "official website" banner are switched off until NMRC confirms it may use them.
- **Land registries**: none is listed in the directory because no registry site could be verified. NMRC should supply
  verified addresses.
- **Wording change**: the check "Administrative review completed" now reads "Property review completed", as the Phase 4
  brief asked. Its meaning text still says the review is not confirmation from a land registry. The FRS wording differs.
- **Minimum sample for prices**: HMIP uses 5 listings. NMRC may want a higher figure before real publication, and
  rules for duplicate and stale listings.
- **Data publishing**: confirm reuse terms with NBS and the information ministry; agree who updates figures and how
  often; confirm the deficit method with the National Housing Data Technical Committee, which NMRC coordinates.

## Before production

- Everything is in the browser: it can be read or edited there. A server must provide authentication, authorisation,
  publication rules, document storage and access, malware scanning, rate limiting and the audit trail.
- Password reset needs a real email service. Passwords must be hashed server-side.
- The Admin Portal must replace the review desk. See [PRODUCTION-READINESS.md](PRODUCTION-READINESS.md) for the full list.
- Invented listings, the review desk and the demonstration accounts load only in `npm run dev` and in `npm run build:sample` (the `__DEMO__` constant). `npm run build` leaves out their data
  and pictures; keep it that way, and delete `data/dev/` once real listings arrive from a server.
- No real documents or personal data should be put into this local build.
- The host must serve `index.html` for unknown paths.

## Not built

Email or SMS notifications, changing a registered email address, deleting an account, reordering photographs beyond
choosing the main picture, clearing files left behind by replaced versions, and pagination of the catalogue.
