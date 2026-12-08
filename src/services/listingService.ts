import { devListings } from '../data/dev/listings';
import { isPublic, searchListings, type Listing, type ListingQuery } from '../domain/listing';

type Place = Pick<Listing, 'state' | 'city' | 'lga' | 'neighbourhood'>;
export interface Facets {
  places: Place[];
  amenities: string[];
}

/**
 * The only way pages read listings. Async so a real API can replace the
 * local data without changing callers. Unpublished listings never leave here.
 */
export const listingService = {
  async search(query: ListingQuery = {}): Promise<Listing[]> {
    return searchListings(devListings, query);
  },
  async get(id: string): Promise<Listing | undefined> {
    return devListings.find((l) => l.id === id && isPublic(l));
  },
  /** Filter choices that actually occur in published listings. */
  async facets(): Promise<Facets> {
    const published = devListings.filter(isPublic);
    return {
      places: published.map(({ state, city, lga, neighbourhood }) => ({ state, city, lga, neighbourhood })),
      amenities: [...new Set(published.flatMap((l) => l.amenities))].sort(),
    };
  },
};

export const unique = (values: string[]) => [...new Set(values)].sort();
