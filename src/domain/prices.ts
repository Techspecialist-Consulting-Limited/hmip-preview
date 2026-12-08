/**
 * Asking prices worked out from HMIP listings. They describe what is advertised
 * here, not the whole market and not completed sales, and are kept apart from
 * published statistics (domain/indicators.ts).
 */
import { searchListings, type Listing, type ListingQuery, type PropertyType, type Transaction } from './listing';

/** Fewer listings than this and no typical price or comparison is shown. */
export const MIN_LISTINGS = 5;

/**
 * One sale-or-rent choice and one property type, always: prices of different
 * kinds are never added together.
 */
export interface PriceQuery {
  transaction: Transaction;
  type: PropertyType;
  state?: string;
  minBedrooms?: number;
  minPrice?: number;
  maxPrice?: number;
}

export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle]! : (sorted[middle - 1]! + sorted[middle]!) / 2;
}

export interface PriceSummary {
  count: number;
  lowest?: number;
  highest?: number;
  /** Only when there are at least MIN_LISTINGS. */
  median?: number;
}

function summarise(listings: readonly Listing[]): PriceSummary {
  const prices = listings.map((l) => l.price);
  if (!prices.length) return { count: 0 };
  return {
    count: prices.length,
    lowest: Math.min(...prices),
    highest: Math.max(...prices),
    median: prices.length >= MIN_LISTINGS ? median(prices) : undefined,
  };
}

/** The same search the catalogue runs, so counts agree and links match. */
const matching = (listings: readonly Listing[], q: ListingQuery) => searchListings(listings, q);

export const priceSummary = (listings: readonly Listing[], q: PriceQuery) => summarise(matching(listings, q));

/** Each state with matching listings, largest median first, then the states with too few. */
export function byState(listings: readonly Listing[], q: PriceQuery): (PriceSummary & { state: string })[] {
  const found = matching(listings, { ...q, state: undefined });
  return [...new Set(found.map((l) => l.state))]
    .map((state) => ({ state, ...summarise(found.filter((l) => l.state === state)) }))
    .sort((a, b) => (b.median ?? 0) - (a.median ?? 0) || b.count - a.count || a.state.localeCompare(b.state));
}

/** How many listings of each type match the other choices. */
export function byType(listings: readonly Listing[], q: PriceQuery, types: readonly PropertyType[]) {
  return types.map((type) => ({ type, count: matching(listings, { transaction: q.transaction, state: q.state, type }).length }));
}

/** The catalogue address that lists exactly the properties behind a figure. */
export function catalogueLink(q: PriceQuery): string {
  const params = new URLSearchParams({ transaction: q.transaction, type: q.type });
  if (q.state) params.set('state', q.state);
  if (q.minBedrooms) params.set('beds', String(q.minBedrooms));
  if (q.minPrice) params.set('minPrice', String(q.minPrice));
  if (q.maxPrice) params.set('maxPrice', String(q.maxPrice));
  return `/homes?${params}`;
}
