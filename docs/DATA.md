# Data provenance

Checked 8 December 2026.

## Sourced facts

| Used for | Value | Source | Confidence |
| --- | --- | --- | --- |
| Housing deficit | 14.925 million units, 2025 | [FMINO release, 26 Jan 2026](https://fmino.gov.ng/fgs-technical-committee-releases-new-housing-data-pegs-deficit-at-15-million-units/) | Government page, read directly |
| MREIF terms | 9.75% fixed, ₦10m to ₦100m, up to 20 years, 10% equity | [Sterling Bank](https://sterling.ng/mreif/) | One lender's page, read directly; other lenders may differ |
| NHF terms | 6%, up to ₦50m, up to 30 years, loan up to 90% of value, six months' contributions | [TVC News, 18 Aug 2026](https://www.tvcnews.tv/how-to-get-mortgage-loan-of-up-to-%E2%82%A650m-from-fmbn-at-6-interest/) | **News report, not an FMBN document.** The 10% deposit is inferred from the 90% limit. Confirm with FMBN |

The calculators assume a third of monthly income goes to repayments. The TVC report describes this as the general
NHF affordability limit; the app applies it to MREIF too.

### World Bank indicators

Read from api.worldbank.org for Nigeria on 8 December 2026. Values and periods are in `src/data/statistics.ts`.

| Indicator | Code | Year |
| --- | --- | --- |
| Population, 237.5 million | `SP.POP.TOTL` | 2025 |
| Urban share, 63.8% | `SP.URB.TOTL.IN.ZS` | 2025 |
| Urban growth, 3.3% | `SP.URB.GROW` | 2025 |
| Urban residents in slums, 48.5% | `EN.POP.SLUM.UR.ZS` | 2022 |
| Electricity access, 62.5% | `EG.ELC.ACCS.ZS` | 2024 |
| Basic drinking water, 82.2% | `SH.H2O.BASW.ZS` | 2024 |
| Basic sanitation, 47.9% | `SH.STA.BASS.ZS` | 2024 |

Definitions on the Housing market page are plain-English versions of the World Bank's indicator notes, read the same
day. The shortfall figure carries no definition beyond who released it: confirm its method with the ministry. The app
states no link between urban growth and the shortfall.

## Directory, publications and guides

- Directory descriptions are short summaries written for this build; each organisation should confirm its own.
  FMBN, FHA, FMHUD and NBS have no website link because their sites did not respond when checked.
- The NESG title comes from the PDF's metadata and the 2016 World Bank title from a search listing.
- "Check a property before you pay" is general advice written for this build. It needs NMRC or legal review.

## Not verified, so not shown

- NMRC address, phone and email (nmrc.com.ng refused automated access).
- Anything from the existing HMIP site (it also refused access).
- Mortgage-to-GDP, home ownership and urbanisation figures (secondary or dated).

## Invented development data

`src/data/dev/listings.ts`: every property, price, seller name and check result is made up. District names are real;
their city and local government assignments are not checked against an official gazetteer. `data/dev/seed.ts` turns
them into verified seller accounts (no password, `example.invalid` addresses, `SAMPLE-` registration numbers) and
property records. Sixteen are published; one waits for review. Nothing there comes from NMRC, a registry or
government. The interface carries no demo label by design, so do not host a build made with `build:sample`, or the
development server, where the public can reach it.

## Images

| File | Source | Licence |
| --- | --- | --- |
| `abuja-katampe-view.jpg` (homepage) | [Kritzolina, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:View_of_Abuja_from_Katampe_hill_01.jpg) | CC BY-SA 4.0 |
| `coat-of-arms.png` | [design.gov.ng](https://www.design.gov.ng/) | National emblem. NMRC must confirm it may use it |
| `dev/*.jpg` (sample listings) | Rendered by `scripts/render-listings.mjs` from each listing's details | Original synthetic work |

Sample listing pictures are computer-generated 3D views. They are not photographs, and their alternative text says
they are computer-generated. Each follows its listing: kind of building, bedrooms (width), features such as parking,
staff quarters, security and borehole (water tank), and whether it is under construction. To change one, edit the
listing or `scripts/render/` and run `node scripts/render-listings.mjs <id>`. `npm run build` leaves them out.
Sellers' uploads are shown as uploaded. No NMRC logo is used.
