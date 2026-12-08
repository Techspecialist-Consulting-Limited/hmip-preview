/** Property listing rules from the Property Listing Module FRS (see section numbers). */
export const TRANSACTIONS = ['For sale', 'For rent'] as const;
export type Transaction = (typeof TRANSACTIONS)[number];

export const PROPERTY_TYPES = ['House', 'Apartment', 'Land', 'Commercial property'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];
/** Search value covering the types a home loan can buy. */
export const HOMES = 'homes';
export const isHome = (type: PropertyType) => type === 'House' || type === 'Apartment';

/** Three independent decisions (FRS 6). None of them implies another. */
export type SellerCheck = 'verified' | 'pending' | 'failed';
export type PropertyCheck = 'documents-submitted' | 'under-review' | 'review-completed' | 'registry-confirmed';
export type Publication = 'draft' | 'submitted' | 'approved' | 'rejected' | 'withdrawn';
export type SellerCategory = 'Individual property owner' | 'Estate agent' | 'Property developer';

/** FRS 6.2 wording. "Verified property" is deliberately never used. */
export const PROPERTY_CHECKS: Record<PropertyCheck, { label: string; meaning: string }> = {
  'documents-submitted': {
    label: 'Documents submitted',
    meaning: 'The seller has uploaded documents. Their authenticity has not been established.',
  },
  'under-review': { label: 'Under review', meaning: 'HMIP is examining the property information and evidence.' },
  'review-completed': {
    label: 'Administrative review completed',
    meaning: 'HMIP’s checks are complete. This is not registry confirmation.',
  },
  'registry-confirmed': {
    label: 'Registry confirmation obtained',
    meaning: 'An authorised check against the relevant registry has been recorded.',
  },
};

export function sellerCheckLabel(seller: { sellerCategory: SellerCategory; sellerCheck: SellerCheck }): string {
  const who = seller.sellerCategory === 'Estate agent' ? 'agency' : 'seller';
  if (seller.sellerCheck === 'verified') return `Verified ${who}`;
  return seller.sellerCheck === 'pending' ? `${who === 'agency' ? 'Agency' : 'Seller'} not yet verified` : `${who === 'agency' ? 'Agency' : 'Seller'} verification failed`;
}

/** Everything here may appear on a public page. Never add documents or seller identifiers (FRS 8). */
export interface Listing {
  id: string;
  reference: string;
  title: string;
  transaction: Transaction;
  type: PropertyType;
  buildingType?: string;
  state: string;
  city: string;
  lga: string;
  neighbourhood: string;
  /** Asking price, or rent for one year. */
  price: number;
  bedrooms?: number;
  bathrooms?: number;
  toilets?: number;
  sizeSqm: number;
  amenities: string[];
  availability: 'Available' | 'Under offer';
  completion?: 'Completed' | 'Under construction';
  listedOn: string;
  updatedOn: string;
  description: string;
  photos: { src: string; alt: string }[];
  sellerName: string;
  sellerCategory: SellerCategory;
  sellerCheck: SellerCheck;
  propertyCheck: PropertyCheck;
  publication: Publication;
}

export type SortOrder = 'newest' | 'price-low' | 'price-high';

export interface ListingQuery {
  text?: string;
  transaction?: string;
  type?: string;
  state?: string;
  city?: string;
  lga?: string;
  neighbourhood?: string;
  minPrice?: number;
  maxPrice?: number;
  minBedrooms?: number;
  minBathrooms?: number;
  minSize?: number;
  amenities?: string[];
  sort?: SortOrder;
}

export const isPublic = (l: Listing) => l.publication === 'approved';

export function searchListings(listings: readonly Listing[], q: ListingQuery): Listing[] {
  const words = (q.text ?? '').toLowerCase().split(/\s+/).filter(Boolean);
  const same = (wanted: string | undefined, actual: string) => !wanted || wanted === actual;
  const atLeast = (wanted: number | undefined, actual = 0) => !wanted || actual >= wanted;

  const matches = listings.filter((l) => {
    const haystack = `${l.reference} ${l.title} ${l.neighbourhood} ${l.city} ${l.lga} ${l.state}`.toLowerCase();
    return (
      isPublic(l) &&
      same(q.transaction, l.transaction) &&
      (q.type === HOMES ? isHome(l.type) : same(q.type, l.type)) &&
      same(q.state, l.state) &&
      same(q.city, l.city) &&
      same(q.lga, l.lga) &&
      same(q.neighbourhood, l.neighbourhood) &&
      atLeast(q.minPrice, l.price) &&
      (!q.maxPrice || l.price <= q.maxPrice) &&
      atLeast(q.minBedrooms, l.bedrooms) &&
      atLeast(q.minBathrooms, l.bathrooms) &&
      atLeast(q.minSize, l.sizeSqm) &&
      (q.amenities ?? []).every((a) => l.amenities.includes(a)) &&
      words.every((w) => haystack.includes(w))
    );
  });

  const order: Record<SortOrder, (a: Listing, b: Listing) => number> = {
    newest: (a, b) => b.listedOn.localeCompare(a.listedOn),
    'price-low': (a, b) => a.price - b.price,
    'price-high': (a, b) => b.price - a.price,
  };
  return matches.sort(order[q.sort ?? 'newest']);
}
