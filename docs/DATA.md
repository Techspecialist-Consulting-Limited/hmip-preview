# Data provenance

Checked 9 December 2026.

## Sourced facts

| Used for | Value | Source | Confidence |
| --- | --- | --- | --- |
| Housing deficit | 14.925 million units, 2025 | [FMINO release, 26 Jan 2026](https://fmino.gov.ng/fgs-technical-committee-releases-new-housing-data-pegs-deficit-at-15-million-units/) | Government page, read directly |
| MREIF terms | 9.75% fixed, up to 20 years, equity from 10% | [MREIF: home buyers](https://www.mreif.com.ng/homebuyers) | Programme page, read directly |
| MREIF loan range | ₦10m to ₦100m | [Sterling Bank MREIF page](https://sterling.ng/mreif/) | One lender's page; the MREIF page gives no range. Other lenders may differ |
| NHF terms | 6% to borrowers, up to ₦50m, up to 30 years, six months of continuous contributions, through accredited mortgage banks | [FMBN: NHF mortgage loan](https://fmbn.gov.ng/products/nhf_mortgage_loan) | Government page, read directly. Replaces the earlier TVC News report |
| NHF deposit | **Not stated by FMBN** | — | The calculators use 10% and say so on screen. NMRC or FMBN must confirm the real rule |

The calculators assume a third of monthly income goes to repayments. The earlier TVC News report described this as the
general NHF affordability limit. It is a calculator assumption, shown as one on screen, and the app applies it to MREIF
too. Results are estimates, not loan approvals.

## Housing construction by state, 2024 (actual dataset)

- Source: the supplied workbook `AHCN_2024_WORLD_HABITAT_DAY_WORLD_PRESS_CONFERENCE_Data_20241105_1_tpyz9t.xlsx`, kept
  unchanged at `public/files/ahcn-2024-state-housing-corporations.xlsx`. Its two sheets are the summary of 36 states and
  the detailed sheet with comments.
- `node scripts/import-ahcn.mjs` reads the workbook and writes `src/data/market/ahcn.json`. `src/data/market/ahcn.ts`
  builds the dataset the pages use. Nothing is typed in by hand.
- Transformation rules: a cell becomes a number only when it is a plain "N units" figure. "None" stays "none"
  (shown as "None reported") and "Not available" stays "not-available". Neither is turned into zero, counted in totals
  or ranked. The meaning of "None" (no homes, or no report) is not confirmed by the source.
- Verified at import and in `src/domain/tables.test.ts`: completed 2,523 across 15 states (15 none, 6 not available);
  under construction 4,952 across 15 states (12 none, 9 not available).
- The detailed sheet's comments are kept word for word as source notes and are never added to totals. Where it says more
  than the summary figure (Lagos, Ogun, Kano, Cross River, Edo, Bayelsa), the wording is kept as detail.
- The Federal Capital Territory is not in the workbook and no value is given for it.
- The organisation is named "Association of Housing Corporations of Nigeria (AHCN)". The workbook uses only "AHCN":
  confirm the full name. The date 5 November 2024 comes from the file name.

## Illustrative datasets

`src/data/dev/illustrative.ts` holds invented, internally consistent datasets for sale prices, rents, building materials,
new homes by zone, home loans by lender type and property transfers. They appear only in `npm run dev` and
`npm run build:sample`, are published by "Illustrative figures", never by an institution, and carry one line saying
they are not official statistics. They are replaced by approved data later without changing the interface.

## Directory

Every organisation in `src/data/organisations.ts` has an official website that responded when checked on 9 December
2026 (NMRC's site refuses automated requests but is the company's own address). No land registry is listed: none of the
registry websites could be verified, and none is invented.

## Housing market figures

All published figures are in `src/data/market/indicators.ts`; every page reads them from there. Retrieved 8 December
2026. Nothing is fetched while the app runs.

| Figures | Source | Type | Licence | What HMIP does to them |
| --- | --- | --- | --- | --- |
| Housing deficit, 14.925 million, 2025 | [FMINO release](https://fmino.gov.ng/fgs-technical-committee-releases-new-housing-data-pegs-deficit-at-15-million-units/) | Government estimate | None stated | Shown as 14.9 million |
| Ownership, renting (Table 3.1), cement walls (3.5), electricity (3.9), 2023/24 | NBS GHS-Panel Wave 5 report, from the [World Bank Microdata Library](https://microdata.worldbank.org/index.php/catalog/6410) | Household survey | None stated | Households with electricity = 100 less the "without" column; matches the report text |
| Population, urbanisation, services, slums, lending rate, 2000 onwards | World Bank API, `src/data/market/worldbank.json` | International estimate | CC BY 4.0 | Years from 2000; four decimals kept; missing years left missing |

- Refresh the World Bank snapshot with `node scripts/fetch-worldbank.mjs`, then review the changes.
- The NBS website did not respond, so the report was read from the Microdata Library. Zone and urban/rural figures
  were checked against its text. No standard errors are printed for these tables.
- The deficit release names people per room as the standard but gives no threshold and no state figures.
- Survey electricity counts households (53.6%); the World Bank counts people (62.5%). Both are labelled.
- No state-level dataset is held. `domain/places.ts` has ISO 3166-2:NG codes and zones ready for one.
- Not included for want of a reliable current source: mortgage lending as a share of GDP, number of mortgages, house
  price indices and completions.

## Directory, publications and guides

- Directory descriptions are short summaries written for this build; each organisation should confirm its own.
  FMBN, FHA, FMHUD and NBS have no website link because their sites did not respond when checked.
- The NESG title comes from the PDF's metadata and the 2016 World Bank title from a search listing.
- "Check a property before you pay" is general advice written for this build. It needs NMRC or legal review.

## Not verified, so not shown

- NMRC address, phone and email (nmrc.com.ng refused automated access).
- Anything from the existing HMIP site (it also refused access).

## Invented development data

`src/data/dev/listings.ts`: every property, price, seller name and check result is made up. District names are real;
their city and local government assignments are not checked against an official gazetteer. `data/dev/seed.ts` turns
them into verified seller accounts (no password, `example.invalid` addresses, `SAMPLE-` registration numbers) and
property records. Twenty-three are published; one waits for review. Nothing there comes from NMRC, a registry or
government. Only Property prices says the listings are examples, so do not host a build made with `build:sample`, or the
development server, where the public can reach it.

## Images

| File | Source | Licence |
| --- | --- | --- |
| `abuja-katampe-view.jpg` (homepage) | [Kritzolina, Wikimedia Commons](https://commons.wikimedia.org/wiki/File:View_of_Abuja_from_Katampe_hill_01.jpg) | CC BY-SA 4.0 |
| `lagos-ikoyi-1920.jpg`, `lagos-ikoyi-1100.jpg` (homepage hero) | Holyreg, [Wikimedia Commons](https://commons.wikimedia.org/) (Ikoyi, Lagos). Resized and compressed | CC BY-SA 4.0 |
| `abuja-homes.jpg` (homepage, buying a home) | Paulo SP, Wikimedia Commons (houses below Katampe Hill, Abuja). Resized and compressed | CC BY-SA 4.0 |
| `coat-of-arms.png` | [design.gov.ng](https://www.design.gov.ng/) | National emblem. NMRC must confirm it may use it |
| `dev/*.jpg` (sample listings) | Rendered by `scripts/render-listings.mjs` from each listing's details | Original synthetic work |

Sample listing pictures are computer-generated 3D views. They are not photographs, and their alternative text says
they are computer-generated. Each follows its listing: kind of building, bedrooms (width), features such as parking,
staff quarters, security and borehole (water tank), and whether it is under construction. To change one, edit the
listing or `scripts/render/` and run `node scripts/render-listings.mjs <id>`. `npm run build` leaves them out.
Sellers' uploads are shown as uploaded. The footer shows the NMRC logo from `public/images/brand/`; HMIP's logo is the file NMRC supplied (225 × 224 px, low resolution). Both need NMRC's approval, and a vector HMIP logo.
