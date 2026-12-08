# HMIP: Housing Market Information Platform

Rebuild of https://hmip.nmrc.com.ng/ for the Nigeria Mortgage Refinance Company (NMRC). It serves citizens,
prospective homeowners, investors, researchers, property sellers and housing institutions. It runs locally for a
private stakeholder presentation first, but it is the foundation of the production application, not a throwaway.

## Scope

Public-facing platform only: homepage and navigation; property listings, details, search and filters; buyer
registration, login and enquiries; seller registration, verification, submission and listing management; housing
data and insights; mortgage and affordability calculators; market directory; research and resources; about and
contact. The internal admin portal is out of scope; simulate its decisions through local services. Assume no live
registry or government integration.

Property features must follow **`HMIP PROPERTY LISTING MODULE FRS.docx`** (project root). Key rules: separate
seller and property statuses; the five property statuses in `src/domain/listing.ts` and never a general
"Verified property" label; only approved listings are public; title documents are never public; browsing needs no
account; no assumed registry integration.

Where the FRS and the project brief differ: the FRS's mock-up includes admin portal screens (7, 11.4), the brief
puts the admin portal out of scope. The brief is followed until the stakeholders say otherwise.

## Product principles

- Question requirements. Flag needless complexity, duplication, weak journeys and misleading data.
- Every element serves a user need. Say each thing once. Reveal detail at the step where it is needed.
- Plain, concise, citizen-friendly language. No filler or marketing copy, no technical terms.
- Never show demo banners, mock-up labels, developer notes, "coming soon" or implementation commentary.
- A section appears in navigation only once it works. No dead buttons or links.

## Design rules

- Nigerian Design System (https://www.design.gov.ng/) is the foundation: `@nigerian-design-system/react` and
  `/styles`. It overrides general design guidance, including on typeface (Inter) and colour.
- Use NDS tokens for colour, type, spacing and radius. App styles live in `src/app/app.css`, prefixed `h-`.
- Premium and institutional: strong type, deliberate spacing, authentic Nigerian imagery with credit and licence.
- Avoid template layouts, piles of cards, badges, decorative icons, notifications, gradients, glass and animation.
- Government identity is configured in `src/app/identity.ts`.

## Engineering standards

- React, TypeScript, Vite, React Router, Vitest. Add a dependency only when it clearly earns its place.
- Layers: `domain/` (pure logic) → `services/` (data access) → `ui/` and `pages/` (presentation). Pages never
  import `data/dev/` directly.
- Persist user workflows locally, behind a service, so an API can replace it.
- Restricted documents and seller identifiers never enter public types or pages.

## Data requirements

- Never invent official statistics or attribute synthetic data to an institution.
- Sourced facts carry their source on screen and are logged in `docs/DATA.md`.
- Invented data stays in `src/data/dev/`.
- Seller verification, submission review, property checks, publication and availability are separate states.
- A simulated check must never read as registry confirmation or government certification.
- Calculations, filters and counts must agree with each other everywhere.

## Quality bar

- WCAG AA, keyboard reachable with visible focus, semantic HTML, alt text, reduced motion respected.
- Check 320, 768, 1024 and 1440 px.
- Before calling work done: `npm run typecheck`, `npm test`, `npm run build`, and try the journey in a browser.

## Commands

`npm run dev` (http://localhost:5173), `npm test`, `npm run typecheck`, `npm run build`, `npm run preview`.
If Vitest fails with "reading 'config'" on Windows, run it from a path with an upper-case drive letter (`C:\`).

See `docs/ARCHITECTURE.md` for structure, routes, states and rules. Review decisions are simulated at `/local-review`
(development only); nothing in the public, buyer or seller screens may link to it or import `services/reviewService.ts`.
