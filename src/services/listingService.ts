import { searchListings, type Listing, type ListingQuery } from '../domain/listing';
import { isGone, publicListing } from '../domain/property';
import { db } from './db';

type Place = Pick<Listing, 'state' | 'city' | 'lga' | 'neighbourhood'>;
export interface Facets {
  places: Place[];
  amenities: string[];
}

function published(): Listing[] {
  const { properties, accounts } = db.read();
  const sellers = new Map(accounts.map((a) => [a.id, a]));
  return properties.flatMap((p) => publicListing(p, sellers.get(p.sellerId)) ?? []);
}

/**
 * The only way public pages read listings. Async so a real API can replace the
 * local data without changing callers. Unpublished listings never leave here.
 */
export const listingService = {
  /** True when the build carries the invented listings (see services/db.ts). */
  includesSamples: import.meta.env.DEV || import.meta.env.MODE === 'sample',
  async search(query: ListingQuery = {}): Promise<Listing[]> {
    return searchListings(published(), query);
  },
  /** Includes sold and let properties, so an old link can say what happened. */
  async get(id: string): Promise<Listing | undefined> {
    return published().find((l) => l.id === id);
  },
  /** Filter choices that actually occur in listings a search can return. */
  async facets(): Promise<Facets> {
    const listed = published().filter((l) => !isGone(l.availability));
    return {
      places: listed.map(({ state, city, lga, neighbourhood }) => ({ state, city, lga, neighbourhood })),
      amenities: [...new Set(listed.flatMap((l) => l.amenities))].sort(),
    };
  },
};

export const unique = (values: string[]) => [...new Set(values)].sort();
