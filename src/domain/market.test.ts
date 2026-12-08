import { describe, expect, it } from 'vitest';
import { datasets } from '../data/market/datasets';
import { indicatorById, indicators } from '../data/market/indicators';
import { areaById, areasOf, formatValue, latest, observationCsv, select, toCsv, yearsOf } from './indicators';
import { searchListings, type Listing, type ListingQuery } from './listing';
import { STATES, STATES_BY_ZONE, STATE_CODES } from './places';
import { byState, byType, catalogueLink, median, MIN_LISTINGS, priceSummary, type PriceQuery } from './prices';

const get = (id: string) => indicatorById(id)!;

describe('published figures', () => {
  it('each have a definition, source, year and at least one observation, with no duplicates', () => {
    for (const i of indicators) {
      expect(i.definition.length, i.id).toBeGreaterThan(20);
      expect(i.source.url, i.id).toMatch(/^https:/);
      expect(i.observations.length, i.id).toBeGreaterThan(0);
      expect(new Set(i.observations.map((o) => `${o.area} ${o.year}`)).size, i.id).toBe(i.observations.length);
      for (const o of i.observations) {
        expect(areaById(o.area), `${i.id} ${o.area}`).toBeDefined();
        if (i.unit === 'percent') expect(o.value >= 0 && o.value <= 100, i.id).toBe(true);
      }
    }
    expect(new Set(indicators.map((i) => i.id)).size).toBe(indicators.length);
  });

  it('are each held by exactly one dataset', () => {
    const held = datasets.flatMap((d) => d.indicatorIds);
    expect([...held].sort()).toEqual(indicators.map((i) => i.id).sort());
    expect(datasets.filter((d) => !d.indicatorIds.length).every((d) => d.access)).toBe(true);
  });

  it('keeps the checked values', () => {
    expect(formatValue(latest(get('deficit')).value, 'homes')).toBe('14.9 million');
    expect(latest(get('own')).value).toBe(70.4);
    expect(latest(get('own'), 'urban').value).toBe(49.1);
    // Own, rent and rent-free cannot exceed the whole.
    for (const area of areasOf(get('own'))) expect(latest(get('own'), area.id).value + latest(get('rent'), area.id).value).toBeLessThanOrEqual(100);
  });

  it('never fills in years that were not published', () => {
    const years = yearsOf(get('slums'));
    expect(years.length).toBeLessThan(years[years.length - 1]! - years[0]! + 1);
  });
});

describe('choosing what to explore', () => {
  it('starts a trend with Nigeria and a single survey with every area', () => {
    expect(select(get('electricity'), {}).areas).toEqual(['NG']);
    expect(select(get('own'), {}).areas).toHaveLength(9);
    expect(select(get('deficit'), {}).rows).toHaveLength(1);
  });

  it('filters by area and years, and puts a reversed range in order', () => {
    const chosen = select(get('electricity'), { areas: ['urban', 'rural'], from: 2020, to: 2010 });
    expect([chosen.from, chosen.to]).toEqual([2010, 2020]);
    expect(chosen.rows).toHaveLength(22);
    expect(chosen.rows.every((r) => r.area !== 'NG' && r.year >= 2010 && r.year <= 2020)).toBe(true);
  });

  it('ignores areas and years the indicator does not have', () => {
    const chosen = select(get('population'), { areas: ['NG-Z-SW', 'nowhere'], from: 1800, to: 3000 });
    expect(chosen.areas).toEqual(['NG']);
    expect([chosen.from, chosen.to]).toEqual([2000, latest(get('population')).year]);
  });
});

describe('CSV downloads', () => {
  it('quotes commas and quotes, and defuses spreadsheet formulas', () => {
    expect(toCsv([['a,b', 'say "x"', '=SUM(A1)', -2]])).toBe('"a,b","say ""x""",\'=SUM(A1),-2\r\n');
  });

  it('holds exactly the chosen observations, with their source', () => {
    const indicator = get('electricity');
    const { rows } = select(indicator, { areas: ['rural'], from: 2022, to: 2024 });
    const lines = observationCsv([{ indicator, rows }]).trim().split('\r\n');
    expect(lines).toHaveLength(1 + rows.length);
    expect(lines[0]).toContain('definition,area,area_level,period,value,unit,source');
    expect(lines.slice(1).every((l) => l.includes('Rural areas') && l.includes('World Bank'))).toBe(true);
  });
});

const listing = (over: Partial<Listing>): Listing => ({
  id: String(Math.random()), reference: 'HMIP-1', title: 'House', transaction: 'For sale', type: 'House', state: 'Lagos', city: 'Lagos', lga: 'Eti-Osa',
  neighbourhood: 'Ajah', price: 10, bedrooms: 3, sizeSqm: 100, amenities: [], availability: 'Available', listedOn: '2026-01-01', updatedOn: '2026-01-01',
  description: '', photos: [], sellerName: 'A', sellerCategory: 'Estate agent', sellerCheck: 'verified', propertyCheck: 'review-completed', ...over,
});

const sales = [10, 20, 30, 40, 1000].map((price) => listing({ price }));
const mixed = [
  ...sales,
  listing({ price: 2, transaction: 'For rent' }),
  listing({ price: 5, type: 'Land', bedrooms: undefined }),
  listing({ price: 60, availability: 'Sold' }),
  listing({ price: 50, availability: 'Under offer', state: 'Ogun' }),
];
const houses: PriceQuery = { transaction: 'For sale', type: 'House' };

describe('asking prices', () => {
  it('takes the middle value', () => {
    expect(median([3, 1, 2])).toBe(2);
    expect(median([4, 1, 3, 2])).toBe(2.5);
  });

  it('counts one kind of listing: no rents, no land, no sold property, under offer included', () => {
    expect(priceSummary(mixed, houses)).toEqual({ count: 6, lowest: 10, highest: 1000, median: 35 });
    expect(priceSummary(mixed, { ...houses, transaction: 'For rent' })).toEqual({ count: 1, lowest: 2, highest: 2, median: undefined });
  });

  it('gives no typical price for a small sample', () => {
    expect(priceSummary(sales.slice(0, MIN_LISTINGS - 1), houses).median).toBeUndefined();
    expect(priceSummary([], houses)).toEqual({ count: 0 });
    expect(byState(mixed, houses).map((s) => [s.state, s.count, s.median])).toEqual([['Lagos', 5, 30], ['Ogun', 1, undefined]]);
  });

  it('changes with the filters and with the listings', () => {
    expect(priceSummary(mixed, { ...houses, maxPrice: 30 }).count).toBe(3);
    expect(priceSummary([...mixed, listing({ price: 25 })], houses).median).toBe(30);
    expect(byType(mixed, houses, ['House', 'Land']).map((t) => t.count)).toEqual([6, 1]);
  });

  it('links to a catalogue search that returns the same listings', () => {
    const query: PriceQuery = { ...houses, state: 'Lagos', minBedrooms: 2, minPrice: 15, maxPrice: 40 };
    const url = new URL(catalogueLink(query), 'http://x');
    const p = url.searchParams;
    const asCatalogue: ListingQuery = {
      transaction: p.get('transaction')!, type: p.get('type')!, state: p.get('state')!,
      minBedrooms: Number(p.get('beds')), minPrice: Number(p.get('minPrice')), maxPrice: Number(p.get('maxPrice')),
    };
    expect(url.pathname).toBe('/homes');
    expect(searchListings(mixed, asCatalogue)).toHaveLength(priceSummary(mixed, query).count);
  });
});

describe('geography', () => {
  it('places every state and the FCT in one zone with a standard code', () => {
    expect(STATES).toHaveLength(37);
    expect(Object.values(STATES_BY_ZONE).flat().sort()).toEqual([...STATES].sort());
    expect(new Set(Object.values(STATE_CODES)).size).toBe(37);
    expect([STATE_CODES['FCT (Abuja)'], STATE_CODES.Lagos, STATE_CODES.Zamfara]).toEqual(['NG-FC', 'NG-LA', 'NG-ZA']);
  });
});
