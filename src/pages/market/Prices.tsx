import { Select } from '../../ui/Select';
import { Button } from '@nigerian-design-system/react';
import { Link, useSearchParams } from 'react-router';
import type { PlaceRow } from '../../domain/explore';
import { formatNaira, formatNairaShort, parseAmount } from '../../domain/format';
import { isHome, PROPERTY_TYPES, TRANSACTIONS, type PropertyType, type Transaction } from '../../domain/listing';
import { byState, byType, catalogueLink, MIN_LISTINGS, priceSummary, type PriceQuery } from '../../domain/prices';
import { listingService, unique } from '../../services/listingService';
import { Bars } from '../../ui/charts';
import { useAsync, usePageTitle } from '../../ui/hooks';
import { BarChart } from '../../ui/dataset/BarChart';
import { ChartPanel } from '../../ui/dataset/ChartPanel';
import { MoneyInput } from '../../ui/MoneyInput';

const NOUNS: Record<PropertyType, [string, string]> = {
  House: ['house', 'houses'],
  Apartment: ['apartment', 'apartments'],
  Land: ['plot of land', 'plots of land'],
  'Commercial property': ['commercial property', 'commercial properties'],
};

export function PropertyPrices() {
  usePageTitle('Property prices');
  const [params, setParams] = useSearchParams();
  const pick = <T extends string>(key: string, options: readonly T[]) => options.find((o) => o === params.get(key)) ?? options[0]!;
  const transaction: Transaction = pick('transaction', TRANSACTIONS);
  const type: PropertyType = pick('type', PROPERTY_TYPES);
  const query: PriceQuery = {
    transaction,
    type,
    state: params.get('state') || undefined,
    minBedrooms: isHome(type) ? Number(params.get('beds')) || undefined : undefined,
    minPrice: Number(params.get('minPrice')) || undefined,
    maxPrice: Number(params.get('maxPrice')) || undefined,
  };
  const listings = useAsync(() => listingService.search(), 'prices');

  function set(key: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  }
  const money = (key: 'minPrice' | 'maxPrice', label: string) => (
    <MoneyInput id={key} label={label} value={query[key]?.toLocaleString('en-NG') ?? ''} onChange={(v) => set(key, parseAmount(v) ? String(parseAmount(v)) : '')} />
  );

  const rent = transaction === 'For rent';
  const each = rent ? ' a year' : '';
  const price = (n: number) => `${formatNaira(n)}${each}`;
  const noun = (n: number) => NOUNS[type][n === 1 ? 0 : 1];
  const all = listings?.data ?? [];
  const found = priceSummary(all, query);
  const states = query.state ? [] : byState(all, query);
  const compared = states.filter((s) => s.median);
  const few = states.filter((s) => !s.median);

  const stateRows: PlaceRow[] = compared.map((st) => ({ place: st.state, cells: { v: { status: 'reported' as const, value: st.median!, original: String(st.median) } } }));
  const measure = { key: 'v', label: rent ? 'Median asking rent' : 'Median asking price', format: 'naira' as const, noun: 'naira' };
  const kinds = byType(all, query, PROPERTY_TYPES);

  return (
    <>
      <form className="h-toolbar" aria-label="Choose properties" onSubmit={(e) => e.preventDefault()}>
        <Select id="transaction" name="transaction" label="Buy or rent" value={transaction} onChange={(e) => set('transaction', e.target.value)}>
          {TRANSACTIONS.map((t) => <option key={t} value={t}>{t === 'For sale' ? 'Buy' : 'Rent'}</option>)}
        </Select>
        <Select id="type" name="type" label="Property type" value={type} onChange={(e) => set('type', e.target.value)}>
          {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
        </Select>
        <Select id="state" name="state" label="State" value={query.state ?? ''} onChange={(e) => set('state', e.target.value)}>
          <option value="">All states</option>
          {unique([...all.map((l) => l.state), ...(query.state ? [query.state] : [])]).map((s) => <option key={s}>{s}</option>)}
        </Select>
        {isHome(type) && (
          <Select id="beds" name="beds" label="Bedrooms" value={String(query.minBedrooms ?? '')} onChange={(e) => set('beds', e.target.value)}>
            <option value="">Any</option>
            {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>{n} or more</option>)}
          </Select>
        )}
        {money('minPrice', rent ? 'Lowest yearly rent' : 'Lowest price')}
        {money('maxPrice', rent ? 'Highest yearly rent' : 'Highest price')}
      </form>

      {listings && found.count === 0 && (
        <div className="h-empty" role="status">
          <h2>No listings match</h2>
          <p>Try another state, a wider price range or fewer bedrooms.</p>
          <Button variant="outline" onClick={() => setParams({ transaction, type }, { replace: true })}>Clear filters</Button>
        </div>
      )}

      {listings && found.count > 0 && (
        <>
          <ul className="h-dsums h-dsums--three" role="status">
            <li className="h-dsum">
              <h2>{found.median ? `Median asking ${rent ? 'rent' : 'price'}` : 'Matching listings'}</h2>
              <p className="h-dsum__figure">{found.median ? price(found.median) : `${found.count} ${noun(found.count)}`}</p>
              <p className="h-dsum__cover">{found.median ? `Half of the ${found.count} matching ${noun(found.count)} ask more and half ask less.` : `A typical price is shown when at least ${MIN_LISTINGS} listings match.`}</p>
            </li>
            <li className="h-dsum">
              <h2>Range of asking {rent ? 'rents' : 'prices'}</h2>
              <p className="h-dsum__figure">{found.lowest === found.highest ? price(found.lowest!) : `${formatNairaShort(found.lowest!)} to ${formatNairaShort(found.highest!)}`}</p>
              <p className="h-dsum__cover">Lowest to highest{rent ? ' yearly rent' : ' price'}{params.get('minPrice') || params.get('maxPrice') ? '. Your limits change these figures' : ''}.</p>
            </li>
            <li className="h-dsum">
              <h2>Listings counted</h2>
              <p className="h-dsum__figure">{found.count}</p>
              <p className="h-dsum__cover">Includes properties under offer or still being built.</p>
            </li>
          </ul>

          <div className="h-ds__grid">
            <ChartPanel
              title={`${measure.label}, by state`}
              meta={query.state ? `${query.state} only. Choose All states to compare states.` : `States with at least ${MIN_LISTINGS} matching listings. Highest first.`}
              footer={
                few.length > 0 ? (
                  <details className="h-details">
                    <summary>{few.length} {few.length === 1 ? 'state has' : 'states have'} too few listings for a median</summary>
                    <ul className="h-plain-list">
                      {few.map((st) => (
                        <li key={st.state}><Link className="nds-link" to={catalogueLink({ ...query, state: st.state })}>{st.state}: {st.count} {noun(st.count)}</Link></li>
                      ))}
                    </ul>
                  </details>
                ) : null
              }
              scope={listingService.includesSamples ? 'The listings used here are made-up examples.' : undefined}
              source="Source: asking prices of properties listed on HMIP. They are not prices paid."
            >
              {() => compared.length >= 2 ? (
                <BarChart rows={stateRows} series={[{ key: 'v', measure }]} placeLabel="State" period="Now" unit={`${measure.label}${each}`} />
              ) : (
                <p>A comparison needs two states with at least {MIN_LISTINGS} matching listings each.</p>
              )}
            </ChartPanel>
            <aside className="h-side" aria-label="More about these listings">
              <section className="h-panel">
                <h2>What is listed {rent ? 'for rent' : 'for sale'}{query.state ? ` in ${query.state}` : ''}</h2>
                <Bars label="Number of listings by property type" bars={kinds.map((t) => ({ label: t.type, value: t.count, text: String(t.count), strong: t.type === type }))} />
              </section>
              <section className="h-panel">
                <h2>Next</h2>
                <p className="h-side__links">
                  <Link className="nds-link" to={catalogueLink(query)}>See {found.count === 1 ? 'this property' : `these ${found.count} properties`}</Link>
                  {!rent && isHome(type) && found.median && <Link className="nds-link" to={`/finance?price=${Math.round(found.median)}`}>Estimate repayments at the median price</Link>}
                </p>
              </section>
            </aside>
          </div>
        </>
      )}
    </>
  );
}
