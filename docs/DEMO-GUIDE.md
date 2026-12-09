# Demonstration guide

For the private NMRC stakeholder presentation. Everything runs on one computer. No internet connection is needed once
the project is installed. Do not deploy this build.

## Start

One-time set-up, with internet: `npm install`.

Presentation build (recommended: faster and steadier than the development server):

```
npm run build:sample
npm run preview
```

Open <http://localhost:4173>. Open the review desk in a second tab of the same browser: <http://localhost:4173/local-review>.

The development server (`npm run dev`, <http://localhost:5173>) shows the same product. Use it only when editing.

`npm run build` makes the build for a real host. It has no sample listings, no sample data sets, no review desk and no
demonstration accounts. Never present or share that build as the demonstration.

Use Microsoft Edge or Google Chrome. Both tabs must use the same browser profile, because the data is kept in that
browser.

## Reset before every presentation

The demonstration accounts exist from the first visit. To start again from the same point:

1. Open `/local-review`.
2. Select **Reset and add demonstration accounts**, then confirm with **Reset and add**.

This deletes everything saved in this browser (accounts, listings, enquiries, uploaded files) and restores the sample
listings, the accounts below and their conversations. **Reset sample data** does the same reset. A private window is also
a clean start: it begins with the sample data and the accounts below.

## The hosted preview

`vercel.json` builds the hosted preview with `npm run build:sample` and serves `index.html` for every address, so page
refreshes and direct links work. The hosted preview therefore has the sample listings, the demonstration accounts and
`/local-review`, so anyone with the link can use them. Each visitor's data stays in their own browser. Restrict who can
open the preview (for example with Vercel deployment protection) while it holds sample content. A real launch uses
`npm run build`, which has none of this.

## Demonstration accounts

All are fictional and use `example.com` addresses. The password for every account is `Demo-HMIP-2025`. Do not use real
names, identity documents or title documents in this build.

| Email | Who | State at the start |
| --- | --- | --- |
| `chinedu.buyer@example.com` | Buyer, Chinedu Okeke | An enquiry about a 3-bedroom house in Gwarinpa, Abuja, with a seller reply, and one about a bungalow in Mowe waiting for a reply |
| `amina.owner@example.com` | Individual property owner, Amina Bello | Verified. Three listings, one to rent |
| `ogunleye.agent@example.com` | Estate agent, Ogunleye Estates | Verified. Three listings. One buyer enquiry to answer |
| `northgate.developer@example.com` | Property developer, Northgate Homes | Verified. Two listings |

The password works in the sign-in page. The review desk also lists one submitted listing (Bayo Ojo's) waiting for review. Sellers other than the three above have
no password and cannot sign in.

## Recommended journeys

Each takes about five minutes. Open the links directly if the audience loses the thread.

### 1. Homebuyer: find an affordable home and contact the seller

1. Homepage. In the home budget panel enter a monthly income (for example 500,000) and savings (for example 5,000,000).
2. Select **See N homes up to ₦…**. The number on the button is the number of results.
3. On Find a property, switch **Buy or rent** to For rent and back. Open **More filters** to narrow by bedrooms or
   place.
4. Open a property. Show the pictures, the specifications, the seller, and **What has been checked**. Point out that no
   property is labelled "verified".
5. Select **Estimate monthly repayments**. The property price is already in the calculator.
6. Back on the property, select **Create a buyer account**, register (fictional details), and send an enquiry.
7. Sign out. Sign in as the seller of that property to read it, or use `chinedu.buyer@example.com` to show a reply.

### 2. Property seller: register, verify, list and answer an enquiry

1. **List a property**, then register as a seller (any category, fictional details).
2. Complete **Verify your account** and send it. The account shows "Awaiting HMIP review".
3. In the review desk tab, under **Sellers to verify**, select **Verify seller**.
4. In the seller tab, refresh is not needed: the account shows as verified. Select **List a property** and complete the
   five steps. Upload any small picture and any small PDF as a fictional document. Save as a draft, leave, return, and
   continue.
5. Review and send the listing.
6. In the review desk, under **Properties to review or publish**: **Start review**, **Record checks completed**,
   **Approve submission**, **Publish**.
7. The listing is now in Find a property. Open it and enquire from another browser window or as the demonstration buyer.
8. As the seller, open **Enquiries** and reply. Change **Availability** to Sold and show that the property leaves the
   search.

Also possible: **Ask for information** (the seller must reply), **Reject**, and **Suspend** or **Remove** a published
listing.

### 3. Investor: compare prices and places

1. **Compare property prices**. Change the state, property type or listing type and watch the figures and chart change.
2. Hover over a bar, or move to it with the arrow keys, to read the figure. Open **States with too few listings** to show why some states have no typical
   price.
3. **Explore housing data**: pick a figure, then compare areas and years. Download the chart as CSV.

### 4. Researcher: find, explore and download data

1. **Data Bank**. Search "construction", filter by subject.
2. Open **Housing construction by state, 2024**. Use the tabs **Overview**, **Explore data**, **Data table**, **About this
   data**.
3. In Explore data, switch between homes completed, homes under construction and **Compare both**. Choose states from the
   list (include one that reported no figure, such as Abia) and show how missing figures are labelled.
4. **Download data** offers the current view as CSV, the full dataset as CSV, and the original Excel workbook.
5. Open an illustrative dataset (for example Sale prices by city) to show a trend view. These carry a line saying the
   figures are illustrative.

### 5. Housing policymaker: need, construction, ownership and coverage

1. **Housing market overview**: housing need, ownership, services and construction.
2. Open the housing construction dataset. In **About this data**, show what the figures cover (state housing
   corporations only) and what they do not (all construction in Nigeria, and the Federal Capital Territory).
3. Open the research report on housing construction from Resources.

## Things to say

- Sample listings, prices, rents and illustrative datasets are invented. The AHCN construction figures are real, from
  the supplied workbook.
- Seller and property checks are separate. "Property review completed" does not confirm ownership.
- The review desk stands in for the internal admin portal, which is outside this stage.

## Known limitations

- All data is kept in the browser. It is not secure, is not shared between computers and disappears if the browser data
  is cleared. A server is needed for real use (see [PRODUCTION-READINESS.md](PRODUCTION-READINESS.md)).
- Password reset codes and "emails" appear only on the review desk. No email or SMS is sent.
- The two tabs must share one browser profile. A different browser, or a private window, is a different database.
- Photographs of sample properties are computer-made renders, not real properties.
- Photo credit and source links open outside websites, and need internet only when selected.
- The AHCN workbook has no licence statement and its publication date is not confirmed. The page says so.
- The Federal Capital Territory is not in the AHCN workbook.

## If something looks wrong

Reload the page. If the data looks wrong, reset as above. If a page is blank after a rebuild, hard-reload
(Ctrl+Shift+R) so the browser does not use files from the earlier build.
