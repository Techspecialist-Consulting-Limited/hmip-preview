import { Select } from '../ui/Select';
import { Button, Checkbox, CheckboxGroup, TextInput } from '@nigerian-design-system/react';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { formatNairaShort, parseAmount } from '../domain/format';
import { HOMES, PROPERTY_TYPES, TRANSACTIONS, type SortOrder } from '../domain/listing';
import { listingService, unique } from '../services/listingService';
import { useAsync, useMediaQuery, usePageTitle } from '../ui/hooks';
import { PageHero } from '../ui/PageHero';
import { PropertyGrid } from '../ui/PropertyCard';
import { MoneyInput } from '../ui/MoneyInput';

const PAGE = 12;
const MORE = ['city', 'lga', 'neighbourhood', 'beds', 'baths', 'size', 'amenity'];

export function Homes() {
  usePageTitle('Find a property');
  // Filters live in the address, so a search can be shared and survives Back.
  const [params, setParams] = useSearchParams();
  const get = (key: string) => params.get(key) ?? '';
  const [showMore, setShowMore] = useState(() => MORE.some((k) => params.has(k)));
  // On small screens the filters fold away so results are not pushed off the page.
  const compact = useMediaQuery('(max-width: 767px)');
  const [showFilters, setShowFilters] = useState(false);

  const [shown, setShown] = useState(PAGE);
  // A new search starts again from the first page.
  useEffect(() => setShown(PAGE), [params.toString()]);

  const facets = useAsync(() => listingService.facets(), 'facets');
  const results = useAsync(
    () =>
      listingService.search({
        text: get('q'),
        transaction: get('transaction'),
        type: get('type'),
        state: get('state'),
        city: get('city'),
        lga: get('lga'),
        neighbourhood: get('neighbourhood'),
        minPrice: Number(get('minPrice')) || 0,
        maxPrice: Number(get('maxPrice')) || 0,
        minBedrooms: Number(get('beds')) || 0,
        minBathrooms: Number(get('baths')) || 0,
        minSize: Number(get('size')) || 0,
        amenities: params.getAll('amenity'),
        sort: (get('sort') || 'newest') as SortOrder,
      }),
    params.toString(),
  );

  function update(change: (next: URLSearchParams) => void) {
    const next = new URLSearchParams(params);
    change(next);
    setParams(next, { replace: true });
  }
  const set = (key: string, value: string, clears: string[] = []) =>
    update((next) => {
      if (value) next.set(key, value);
      else next.delete(key);
      clears.forEach((k) => next.delete(k));
    });

  const places = (facets?.data.places ?? []).filter((p) => !get('state') || p.state === get('state'));
  const placeSelect = (key: 'city' | 'lga' | 'neighbourhood', label: string) => (
    <Select id={key} name={key} label={label} value={get(key)} onChange={(e) => set(key, e.target.value)}>
      <option value="">Any</option>
      {unique(places.map((p) => p[key])).map((v) => <option key={v}>{v}</option>)}
    </Select>
  );
  const minimumSelect = (key: string, label: string, options: number[], unit = '') => (
    <Select id={key} name={key} label={label} value={get(key)} onChange={(e) => set(key, e.target.value)}>
      <option value="">Any</option>
      {options.map((n) => <option key={n} value={n}>{n}{unit} or more</option>)}
    </Select>
  );
  const money = (key: 'minPrice' | 'maxPrice', label: string) => (
    <MoneyInput
      id={key}
      label={label}
      value={Number(get(key)) ? Number(get(key)).toLocaleString('en-NG') : ''}
      onChange={(v) => set(key, parseAmount(v) ? String(parseAmount(v)) : '')}
    />
  );
  // Carry the choices that the price page also understands.
  const priceChoice = () => {
    const kept = new URLSearchParams([...params].filter(([k, v]) => ['transaction', 'type', 'state', 'beds'].includes(k) && v !== HOMES));
    return kept.size ? `?${kept}` : '';
  };
  const chosen = [...params.keys()].filter((k) => k !== 'sort' && k !== 'q');
  const filtered = chosen.length > 0 || params.has('q');
  const clear = () => setParams({}, { replace: true });
  const count = results?.data.length ?? 0;
  const rent = get('transaction') === 'For rent';
  // Each applied filter, with the change that removes it.
  const applied: { label: string; remove: () => void }[] = [
    get('q') && { label: `“${get('q')}”`, remove: () => set('q', '') },
    get('transaction') && { label: rent ? 'Rent' : 'Buy', remove: () => set('transaction', '') },
    get('type') && { label: get('type') === HOMES ? 'Houses and apartments' : get('type'), remove: () => set('type', '') },
    get('state') && { label: get('state'), remove: () => set('state', '', ['city', 'lga', 'neighbourhood']) },
    get('city') && { label: get('city'), remove: () => set('city', '') },
    get('lga') && { label: get('lga'), remove: () => set('lga', '') },
    get('neighbourhood') && { label: get('neighbourhood'), remove: () => set('neighbourhood', '') },
    Number(get('minPrice')) && { label: `From ${formatNairaShort(Number(get('minPrice')))}`, remove: () => set('minPrice', '') },
    Number(get('maxPrice')) && { label: `Up to ${formatNairaShort(Number(get('maxPrice')))}`, remove: () => set('maxPrice', '') },
    get('beds') && { label: `${get('beds')}+ bedrooms`, remove: () => set('beds', '') },
    get('baths') && { label: `${get('baths')}+ bathrooms`, remove: () => set('baths', '') },
    get('size') && { label: `${get('size')} m² or more`, remove: () => set('size', '') },
    ...params.getAll('amenity').map((a) => ({
      label: a,
      remove: () => update((next) => {
        const rest = next.getAll('amenity').filter((x) => x !== a);
        next.delete('amenity');
        rest.forEach((x) => next.append('amenity', x));
      }),
    })),
  ].filter(Boolean) as { label: string; remove: () => void }[];
  const summary = [
    `${count} ${count === 1 ? 'property' : 'properties'}`,
    get('transaction') && get('transaction').toLowerCase(),
    (get('neighbourhood') || get('city') || get('state')) && `in ${get('neighbourhood') || get('city') || get('state')}`,
  ].filter(Boolean).join(' ');

  return (
    <>
      <PageHero
        overlap
        image="abujaHomes"
        position="50% 45%"
        title="Find a property"
        lead="Explore homes, land and commercial properties for sale or rent across Nigeria."
      />
      <div className="nds-container h-searchwrap">
        <div className="h-searchpanel">
          <form className="h-keyword" role="search" aria-label="Search by words" onSubmit={(e) => e.preventDefault()}>
            <TextInput id="q" name="q" type="search" label="Place, property name or reference" value={get('q')} onChange={(e) => set('q', e.target.value)} />
            {compact && (
              <Button type="button" variant="outline" aria-expanded={showFilters} aria-controls="filters" onClick={() => setShowFilters(!showFilters)}>
                {showFilters ? 'Hide filters' : `Filters${chosen.length ? ` (${chosen.length})` : ''}`}
              </Button>
            )}
          </form>
      <form id="filters" className="h-filters" aria-label="Filters" hidden={compact && !showFilters} onSubmit={(e) => e.preventDefault()}>
        <Select id="transaction" name="transaction" label="Buy or rent" value={get('transaction')} onChange={(e) => set('transaction', e.target.value)}>
          <option value="">Both</option>
          {TRANSACTIONS.map((t) => <option key={t} value={t}>{t === 'For sale' ? 'Buy' : 'Rent'}</option>)}
        </Select>
        <Select id="type" name="type" label="Property type" value={get('type')} onChange={(e) => set('type', e.target.value)}>
          <option value="">All types</option>
          <option value={HOMES}>Houses and apartments</option>
          {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
        </Select>
        <Select id="state" name="state" label="State" value={get('state')} onChange={(e) => set('state', e.target.value, ['city', 'lga', 'neighbourhood'])}>
          <option value="">All states</option>
          {unique(facets?.data.places.map((p) => p.state) ?? []).map((s) => <option key={s}>{s}</option>)}
        </Select>
        {money('minPrice', get('transaction') === 'For rent' ? 'Minimum rent a year' : 'Minimum price')}
        {money('maxPrice', get('transaction') === 'For rent' ? 'Maximum rent a year' : 'Maximum price')}
        {showMore && (
          <>
            {placeSelect('city', 'City')}
            {placeSelect('lga', 'Local government area')}
            {placeSelect('neighbourhood', 'Neighbourhood')}
            {minimumSelect('beds', 'Bedrooms', [1, 2, 3, 4, 5])}
            {minimumSelect('baths', 'Bathrooms', [1, 2, 3, 4, 5])}
            {minimumSelect('size', 'Size', [80, 150, 250, 400, 600], ' m²')}
            <CheckboxGroup legend="Features">
              {facets?.data.amenities.map((a) => (
                <Checkbox
                  key={a}
                  id={`amenity-${a.replaceAll(' ', '-')}`}
                  label={a}
                  checked={params.getAll('amenity').includes(a)}
                  onChange={(e) =>
                    update((next) => {
                      const rest = next.getAll('amenity').filter((x) => x !== a);
                      next.delete('amenity');
                      [...rest, ...(e.target.checked ? [a] : [])].forEach((x) => next.append('amenity', x));
                    })
                  }
                />
              ))}
            </CheckboxGroup>
          </>
        )}
      </form>
        </div>
      </div>

      <div className="nds-container h-body">
      <div className="h-results-bar h-results-bar--homes">
        <p role="status">{results && summary}</p>
        {(!compact || showFilters) && (
          <Button variant="tertiary" size="sm" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
            {showMore ? 'Fewer filters' : 'More filters'}
          </Button>
        )}
        {filtered && <Button variant="tertiary" size="sm" onClick={clear}>Clear filters</Button>}
        <Link className="nds-link h-results-bar__prices" to={`/market/prices${priceChoice()}`}>Compare property prices</Link>
        <Select id="sort" name="sort" label="Sort by" value={get('sort') || 'newest'} onChange={(e) => set('sort', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price-low">Lowest price</option>
          <option value="price-high">Highest price</option>
        </Select>
      </div>

      {applied.length > 0 && (
        <ul className="h-applied" aria-label="Applied filters">
          {applied.map((a) => (
            <li key={a.label}>
              <Button variant="outline" size="sm" aria-label={`Remove filter: ${a.label}`} onClick={a.remove}>{a.label}<span aria-hidden="true"> ×</span></Button>
            </li>
          ))}
        </ul>
      )}

      <h2 className="nds-sr-only">Results</h2>
      {!results && <div className="h-pending" aria-busy="true" />}
      {results && (results.data.length ? (
        <>
          <PropertyGrid listings={results.data.slice(0, shown)} />
          {results.data.length > shown && (
            <div className="h-more">
              <p role="status">Showing {shown} of {results.data.length} properties</p>
              <Button variant="outline" onClick={() => setShown(shown + PAGE)}>Show more properties</Button>
            </div>
          )}
        </>
      ) : (
        <div className="h-empty">
          <h3>{filtered ? 'No properties match' : 'No properties are listed yet'}</h3>
          {filtered && <p>Try a wider price range, another location or fewer features.</p>}
          {filtered && <Button variant="outline" onClick={clear}>Show all properties</Button>}
        </div>
      ))}
      </div>
    </>
  );
}
