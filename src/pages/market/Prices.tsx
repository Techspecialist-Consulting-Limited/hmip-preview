import { Button, Select } from '@nigerian-design-system/react';
import { Link, useSearchParams } from 'react-router';
import { formatNaira, parseAmount } from '../../domain/format';
import { isHome, PROPERTY_TYPES, TRANSACTIONS, type PropertyType, type Transaction } from '../../domain/listing';
import { byState, byType, catalogueLink, MIN_LISTINGS, priceSummary, type PriceQuery } from '../../domain/prices';
import { listingService, unique } from '../../services/listingService';
import { Bars } from '../../ui/charts';
import { useAsync, usePageTitle } from '../../ui/hooks';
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

  return (
    <>
      <h1>Compare property prices</h1>
      <p className="h-lead">Asking prices of properties listed on HMIP. They are not prices actually paid, and do not cover the whole market.</p>
      {listingService.includesSamples && <p className="h-source">The listings used here are made-up examples.</p>}

      <form className="h-controls" aria-label="Choose properties" onSubmit={(e) => e.preventDefault()}>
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

      {listings && (found.count === 0 ? (
        <div className="h-empty" role="status">
          <h2>No listings match</h2>
          <p>Try another state, a wider price range or fewer bedrooms.</p>
          <Button variant="outline" onClick={() => setParams({ transaction, type }, { replace: true })}>Clear filters</Button>
        </div>
      ) : (
        <section aria-labelledby="result" className="h-prices">
          <h2 id="result" className="nds-sr-only">Result</h2>
          <div role="status">
            {found.median ? (
              <>
                <p>Median asking {rent ? 'rent' : 'price'}</p>
                <p className="h-figure">{price(found.median)}</p>
                <p>Half of the {found.count} matching {noun(found.count)} ask more than this and half ask less.</p>
              </>
            ) : (
              <>
                <p className="h-figure">{found.count} {noun(found.count)}</p>
                <p>A typical price is shown when at least {MIN_LISTINGS} listings match.</p>
              </>
            )}
            <p>
              {found.lowest === found.highest ? `Asking ${price(found.lowest!)}.` : `Asking prices run from ${price(found.lowest!)} to ${price(found.highest!)}.`}
              {params.get('minPrice') || params.get('maxPrice') ? ' Your price limits change these figures.' : ''}
            </p>
          </div>
          <p className="h-source">Counts properties on sale or to rent now, including those under offer or still being built.</p>
          <p className="h-actions-row">
            <Link className="nds-link" to={catalogueLink(query)}>See {found.count === 1 ? 'this property' : `these ${found.count} properties`}</Link>
            {!rent && isHome(type) && found.median && <Link className="nds-link" to={`/finance?price=${Math.round(found.median)}`}>Estimate repayments at the median price</Link>}
          </p>
        </section>
      ))}

      <div className="h-overview">
        {states.length > 0 && (
          <section aria-labelledby="states">
            <h2 id="states">By state</h2>
            {compared.length > 0 && (
              <Bars
                label="Median asking price by state"
                bars={compared.map((s) => ({ label: s.state, note: `${s.count} listings`, value: s.median!, text: price(s.median!) }))}
              />
            )}
            {compared.length < 2 && <p>A comparison needs two states with at least {MIN_LISTINGS} matching listings each.</p>}
            {few.length > 0 && (
              <>
                <h3>Too few to give a median</h3>
                <ul className="h-plain-list">
                  {few.map((s) => (
                    <li key={s.state}><Link className="nds-link" to={catalogueLink({ ...query, state: s.state })}>{s.state}: {s.count} {noun(s.count)}</Link></li>
                  ))}
                </ul>
              </>
            )}
          </section>
        )}
        {listings && (
          <section aria-labelledby="types">
            <h2 id="types">What is listed {rent ? 'for rent' : 'for sale'}{query.state ? ` in ${query.state}` : ''}</h2>
            <Bars
              label="Number of listings by property type"
              bars={byType(all, query, PROPERTY_TYPES).map((t) => ({ label: t.type, value: t.count, text: String(t.count), strong: t.type === type }))}
            />
          </section>
        )}
      </div>
    </>
  );
}
