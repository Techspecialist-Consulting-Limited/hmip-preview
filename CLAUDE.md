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

## Current stage: private stakeholder presentation

This is the first functional version of the future HMIP, built for a private, local presentation to NMRC. It is not a
production implementation or a full migration of the legacy platform. It must show the proposed product experience,
premium design, complete journeys, interactive data exploration, connected housing services and the value of the future
HMIP. It must look and behave like the intended production platform.

- The existing HMIP (https://hmip.nmrc.com.ng/) is a reference for capabilities, information categories and services.
  Do not research, source, validate or migrate its 46 datasets.
- The supplied AHCN 2024 workbook is the primary example of an actual dataset. Keep its original file and values.
- Where actual data has not been supplied, use realistic, internally consistent illustrative data for areas such as
  housing construction, sale prices, rents, building material costs, housing supply, mortgage finance, homeownership,
  transactions, geographical comparisons and historical trends. Illustrative data stays in `src/data/dev/`, apart from
  actual source datasets, and is never attributed to a government or other institution.
- The Abuja Real Estate Market report shows good data communication only. Copy none of its data, findings, branding
  or design.
- No demonstration banners, placeholder or "coming soon" notices, developer commentary, Lorem Ipsum, empty charts or
  meaningless numbers. Where illustrative figures could be mistaken for official statistics, add one concise,
  contextual line next to them. Keep provenance in the data and docs. The illustrative nature is also explained in the
  stakeholder briefing.
- Every chart, filter, comparison, calculation, table and download shown must work.
- Build reusable components and structured data models, so approved data can replace illustrative data without
  redesign. Data, validation, business rules and integrations from stakeholders come after NMRC approves the direction;
  they do not block this build.
- Priorities, in order: premium design; meaningful presentation of information; functional, connected journeys;
  interactive visualisations; simple, intentional wording; reusable, maintainable code; presentation readiness.
- Users discover, explore, compare and download housing data inside HMIP. External links give attribution and
  verification, not the main way to reach data HMIP may display.

## Product principles

- Question requirements. Flag needless complexity, duplication, weak journeys and misleading data.
- Every element serves a user need. Say each thing once. Reveal detail at the step where it is needed.
- Never show demo banners, mock-up labels, developer notes, "coming soon" or implementation commentary.
- A section appears in navigation only once it works. No dead buttons or links.

## Content standards

Every word, sentence, heading, label, description and instruction in HMIP must be intentional, meaningful and easy to
understand. Write for ordinary Nigerians with different levels of literacy and of familiarity with technology, housing
and finance. Use simple, professional English. Do not write childishly.

Never write vague expressions, idioms or metaphors, needless technical or bureaucratic terms, promotional statements,
unsupported claims, repeated information, filler, long sentences, stock AI phrasing, or text that only fills a layout.

Before adding text, ask: What does it mean? Who needs to read it? Will an ordinary person understand it at once? Does
it help them understand or act? Does available information support it? Can it be simpler? Is it needed at all?
Remove text that has no purpose.

Use one term for one thing:

| Use | Not |
| --- | --- |
| for rent, rent out, Rented | to let, letting, Let |
| title documents (give the example "Certificate of Occupancy") | ownership papers, evidence |
| property name (the seller's short name for a listing) | title |
| enquiry (the message a buyer sends) | lead, request |
| home loan; "mortgage" only in a programme's name | facility, product |
| HMIP (not "we") | the platform, the system |

Do not change the meaning of an approved business rule or verification status to make it shorter. Add a brief
explanation instead. The wording of the property checks in `src/domain/listing.ts` is the single source.

## Visual design rules

- Every visual element serves a purpose. No image, chart, card, icon, badge or background section just because pages
  usually have one. A photograph must show something the words cannot.
- Strong hierarchy, refined type, balanced layouts, appropriate density, consistent components, purposeful colour,
  deliberate spacing and one clear primary action.
- No oversized decorative images, excessive white space or pages that read like documentation. Simple must not look
  unfinished.
- Follow the Nigerian Design System and keep HMIP distinct within it.

## Plain wording

Wording is part of the design. Review every word before it ships, not only grammar.

- Before adding any text ask: What exactly does it mean? Why does the person need it? Would someone with no housing or finance knowledge understand it at once? Does it help them decide or act? Is this the right place for it? Is it already said elsewhere? Can it be simpler? Is it needed at all? If it has no purpose, remove it.
- Use plain, natural, professional English. No awkward AI phrasing, bureaucratic language, unexplained abbreviations, vague statistical labels, generic marketing, repeated information, implementation terms or unsupported conclusions.
- Do not swap one complicated expression for another. Sophistication comes from design, function and intelligence, not language.
- Say "towns and cities" for urban areas. Explain abbreviations at first use, or use the full name (National Housing Fund (NHF) mortgage).
- Name a statistic by what it counts: "Estimated number of additional homes needed", "Households that own their homes", "People with access to electricity". Keep the year, the source and the definition. A deficit is an estimate, not a count of homeless people. Ownership counts households. Electricity access is not a constant supply.
- One safety message, once: "Listing approval does not guarantee property ownership. Always carry out independent ownership checks before paying."
- The same thing has the same name everywhere: Housing data, Home loans, Data Bank, Find a property, List a property.
- When any page is touched, check it for the same problems.

## Navigation

- A sticky header (`src/app/SiteHeader.tsx`, items in `src/app/routes.ts`): logo left, primary navigation centre, Sign in and List a property right. Find a property; Housing data, Home loans and Resources are dropdowns of existing routes. Dropdown links carry an icon and one plain line of help (desktop only). No mega menus or images.
- The header is fixed and its page space is reserved, so it can become compact on scroll without moving content. Anchor targets clear it (`scroll-padding-top`).
- Dropdowns open by hover (mouse only, with a short delay), click, touch and keyboard (Enter, arrows, Home, End, Escape), and close on outside click and Escape. Mobile: a menu button, grouped expandable sections, account actions always at the bottom.
- Add a page to the navigation only when it works. Keep labels the same as the page headings they lead to.

## Motion design

Motion makes HMIP feel responsive and finished. It is purposeful, restrained and never required to read or act.

- Every animation must show hierarchy, answer an action, give feedback or reveal data. Do not animate an element just because animation is available.
- Tokens live in `src/app/app.css` (`--h-ease`, `--h-dur-micro` 160ms, `--h-dur-hover` 240ms, `--h-dur-ui` 320ms, `--h-dur-section` 560ms, `--h-dur-hero` 800ms). Use them; do not add new timings.
- Reusable pieces are in `src/ui/motion.tsx`: `Reveal` (section and staggered entrances, image settle), `CountUp`, `useInView`, `startMotion`. Prefer CSS to a library; add no animation dependency.
- Animate `transform` and `opacity` only (plus SVG path draw). Never move layout. No layout shift, no delay to navigation or form submission.
- Content is always in the page. Hiding applies only under `html.h-motion`, which is set only when the person has not asked for reduced motion and the browser supports `IntersectionObserver`. Under `prefers-reduced-motion: reduce` everything shows at once and nothing moves, including parallax and smooth scrolling.
- Scrolling is never hijacked: native scrolling, smooth only for anchor and hash links, `scroll-padding-top` for anchors, Back restores the scroll position (`Layout.tsx`).
- Charts draw once, when first seen, and never replay on scroll. They change smoothly when a filter changes. Animation must end exactly on the true values: count-ups stop on the real figure, bars scale to their real ratio, and a calculator result is never counted through false values.
- Hover and focus feedback is small: lift of at most 3px, image zoom of at most 3%, colour and border changes. Focus outlines stay visible.
- Check motion in a browser at normal and reduced settings before calling work done.

## Design rules

- Nigerian Design System (https://www.design.gov.ng/) is the foundation: `@nigerian-design-system/react` and
  `/styles`. It governs accessibility, typography (Inter), colour, components, responsive behaviour, spacing and
  usability. Keep NDS component behaviour and tokens. Record any deviation in `docs/ARCHITECTURE.md`.
- The application is a product, not the design system's documentation site. Simple does not mean plain. Use creative
  page composition: full-width photographic and colour sections, strong type, layered composition and restrained depth.
  Keep the shared content grid (`nds-container`) inside full-width sections.
- HMIP identity: deep forest green and the primary green, white and warm neutral surfaces, subtle sage backgrounds, real
  housing photography with credit and licence. Classic, contemporary, institutional, trustworthy.
- Use NDS tokens for colour, type, spacing and radius. App styles live in `src/app/app.css`, prefixed `h-`.
- Avoid template layouts, piles of identical cards, decorative badges and icons, glass, heavy gradients and decorative
  animation (purposeful motion, above, is wanted). Photography, a dark scrim on a photograph, restrained shadows and layered panels are welcome where they
  improve the design.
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
- A statistic shows its year, source and definition. State no cause or trend the source does not state.
- Published figures live in `src/data/market/`. Asking prices from listings stay separate from them, name HMIP listings
  as their basis, and give no typical price below the minimum sample in `domain/prices.ts`.
- The notice about sample data is one concise line beside the figures, shown only in builds that contain them (for example on Property prices and on illustrative datasets).
- Invented data stays in `src/data/dev/`, with its pictures in `public/images/dev/`. `npm run build` leaves both out.
- Never show a photograph of a real property as a picture of an invented listing.
- Record an unresolved NMRC policy in `docs/ARCHITECTURE.md`; do not settle it silently in code.
- Seller verification, submission review, property checks, publication and availability are separate states.
- A simulated check must never read as registry confirmation or government certification.
- Calculations, filters and counts must agree with each other everywhere.

## Quality bar

- WCAG AA, keyboard reachable with visible focus, semantic HTML, alt text, reduced motion respected.
- Check 320, 768, 1024 and 1440 px.
- Before calling work done: `npm run typecheck`, `npm test`, `npm run build`, and try the journey in a browser.

## Commands

`npm run dev` (http://localhost:5173), `npm test`, `npm run typecheck`, `npm run build` (production: no sample data, review desk or demonstration accounts), `npm run build:sample` (presentation build, also used by `vercel.json` for the hosted preview), `npm run preview`. Demonstration steps: `docs/DEMO-GUIDE.md`.
If Vitest fails with "reading 'config'" on Windows, run it from a path with an upper-case drive letter (`C:\`).

See `docs/ARCHITECTURE.md` for structure, routes, states and rules. Review decisions are simulated at `/local-review`
(development and presentation builds only, `__DEMO__`); nothing in the public, buyer or seller screens may link to it or import `services/reviewService.ts`.

## Select lists

Use `src/ui/Select.tsx`, not the browser's select. It opens a list that floats over the page without changing the height of the form around it, shows no scrollbar, and keeps NDS keyboard and screen reader behaviour. Pass `qualify` where the group matters (neighbourhoods by state).
