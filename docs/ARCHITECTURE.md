# Architecture

Single-page React app. No backend yet.

```
src/
  app/        shell, routes, navigation, identity, styles
  pages/      one file per route
  ui/         reusable components and hooks
  services/   async data access (the seam for a future API)
  domain/     pure types and logic: loans, listing search, formatting
  data/       sourced reference data; data/dev/ holds invented data
```

## Routes

| Route | Page |
| --- | --- |
| `/` | Homepage |
| `/homes`, `/homes/:id` | Property search and details, with buyer enquiries |
| `/market` | Sourced housing indicators |
| `/finance` | Affordability, loan comparison, repayments (`/calculators` redirects here) |
| `/directory` | Housing market organisations |
| `/resources`, `/resources/:slug` | Guides and publications |
| `/about` | About, sources, photo credits (no NMRC contact details yet) |
| `/sell` | Seller entry point |
| `/register`, `/sign-in`, `/account` | Buyer and seller accounts |

## FRS gaps still open

- Property submission form and document upload (5, 8).
- Seller listing management and seller replies to enquiries.
- Simulated administrator decisions: verify a seller, review a property, approve publication (9). Until then a
  seller account stays "awaiting review".
- Issue reporting (10), password recovery, account editing.
- Photographs for most listings (2.1, 2.3).

## Before production

- Accounts and enquiries live in the browser's local storage. This is not real authentication, and enquiries reach
  nobody. Replace `services/accountService.ts` with a server.
- Listings are bundled into the browser app, including unpublished ones, which are only filtered on screen. A
  server must enforce publication status, authentication and document access.
- No real documents or personal data should be put into this local build.
- The host must serve `index.html` for unknown paths.
