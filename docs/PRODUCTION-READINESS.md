# Production readiness

What must happen after NMRC approves the direction. None of this is built. The current build is a working front end
for a private presentation: it keeps all data in the browser, which can be read and changed there.

## Local architecture today (separate from the public interface)

| Area | Now | Limit |
| --- | --- | --- |
| Accounts and sign-in | `localStorage`, passwords salted and hashed in the browser | Not secure. Anyone with the browser can read or edit it |
| Listings, enquiries, reports, audit trail | `localStorage` (`hmip.db`) | Per browser, lost if cleared, about 5 MB |
| Uploaded photos and documents | IndexedDB (`hmip.files`) | Per browser. No malware scan, no access control beyond the app |
| Review and publication | Local review desk (`/local-review`) | A stand-in for the admin portal. No roles or login |
| Email and SMS | None. Messages appear on the review desk | No notifications |
| Sample data | `src/data/dev/`, only in development and presentation builds | Delete when real listings exist |

The service layer (`src/services/`) is the seam: screens call it and never touch storage. Replace the service
implementations with API calls and keep the screens.

## Work after approval

### Backend and database
- API and database for accounts, sellers, properties, documents, enquiries, reports and the audit trail.
- Separate public, seller, buyer and administrator permissions, enforced on the server.
- Replace the review desk with the real admin portal, and read verification and publication decisions from it.
- Migrations, backups and an agreed record retention period.

### Authentication and account security
- Server-side password hashing, rate limiting, lockout, email verification and password reset by email.
- Multi-factor sign-in for sellers and administrators. Session expiry and sign-out on all devices.
- Remove the demonstration accounts and the shared demonstration password.

### Document storage
- Private object storage with signed, short-lived links. Title documents visible only to authorised administrators.
- Malware scanning, file type checks, size limits and an access log.

### Institutional verification
- Decide the property verification approach (administrator-led, or registry-backed). The module does not assume
  registry access. "Registry confirmation obtained" must stay unused until a registry process exists.
- Agree the checklist, who performs each check, how long it takes and how results are recorded.
- Agree seller and agency verification (for example business registration checks).

### Datasets and migration
- Replace illustrative data sets with approved ones, with owner, year, definition, source and licence for each.
- Confirm the licence and the publication date of the AHCN 2024 workbook, and whether the Federal Capital Territory
  figures can be added.
- Decide who updates data, how often, and how corrections are published. Migrate from the earlier HMIP only what NMRC
  chooses to keep.

### Data governance, privacy and regulation
- Confirm the lawful basis, notices and retention for personal data under the Nigeria Data Protection Act.
- Decide what buyers and sellers see of each other, and for how long.
- Terms of use and a policy for reported listings, fraud and removal.
- Confirm that partner logos, photographs and any government marks may be used, and the wording of an "official
  website" statement.

### Third-party integrations
- Email and SMS provider. Optional: payment for promoted listings (out of scope now), mapping, and registry or lender
  systems if access is agreed.
- Replace the stored lender and programme details with a maintained source, with a date shown on each rate.

### Hosting, deployment and operations
- Production hosting with the build command `npm run build` (never `build:sample`), HTTPS, a custom domain, and
  `index.html` served for unknown paths.
- Staging environment, continuous integration running `npm run typecheck`, `npm test` and the build.
- Monitoring, error reporting, uptime alerts, and a support route for users.
- Add the browser test scripts used in the acceptance report to the repository once a test runner is agreed.
- Split the main script by route, compress images (some partner logos are larger than needed) and re-measure.

### Accessibility and content
- Test with screen readers and on real phones and tablets, in several browsers.
- Review all wording with NMRC and a sample of ordinary users.

### Decisions NMRC must make
These are listed with their context in [ARCHITECTURE.md](ARCHITECTURE.md) under "Decisions for NMRC":
the minimum listing sample for price figures, the verification approach, who may list, data reuse terms, and the policy
for duplicate and stale listings.
