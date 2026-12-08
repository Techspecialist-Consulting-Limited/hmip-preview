import { Button, Checkbox, CheckboxGroup, Select, TextInput } from '@nigerian-design-system/react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import { parseAmount } from '../domain/format';
import { HOMES, PROPERTY_TYPES, TRANSACTIONS, type SortOrder } from '../domain/listing';
import { listingService, unique } from '../services/listingService';
import { useAsync, useMediaQuery, usePageTitle } from '../ui/hooks';
import { PropertyGrid } from '../ui/PropertyCard';
import { MoneyInput } from '../ui/MoneyInput';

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
  const summary = [
    `${count} ${count === 1 ? 'property' : 'properties'}`,
    get('transaction') && get('transaction').toLowerCase(),
    (get('neighbourhood') || get('city') || get('state')) && `in ${get('neighbourhood') || get('city') || get('state')}`,
  ].filter(Boolean).join(' ');

  return (
    <div className="h-page nds-container">
      <h1>Find a property</h1>
      <form className="h-keyword" role="search" aria-label="Search by words" onSubmit={(e) => e.preventDefault()}>
        <TextInput id="q" name="q" type="search" label="Search by place, property name or reference" value={get('q')} onChange={(e) => set('q', e.target.value)} />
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
        {money('minPrice', get('transaction') === 'For rent' ? 'Lowest yearly rent' : 'Lowest price')}
        {money('maxPrice', get('transaction') === 'For rent' ? 'Highest yearly rent' : 'Highest price')}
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

      <div className="h-results-bar">
        <p role="status">{results && summary}</p>
        {(!compact || showFilters) && (
          <Button variant="tertiary" size="sm" aria-expanded={showMore} onClick={() => setShowMore(!showMore)}>
            {showMore ? 'Fewer filters' : 'More filters'}
          </Button>
        )}
        {filtered && <Button variant="tertiary" size="sm" onClick={clear}>Clear filters</Button>}
        <Select id="sort" name="sort" label="Sort by" value={get('sort') || 'newest'} onChange={(e) => set('sort', e.target.value)}>
          <option value="newest">Newest</option>
          <option value="price-low">Lowest price</option>
          <option value="price-high">Highest price</option>
        </Select>
      </div>

      <p className="h-note"><Link className="nds-link" to={`/market/prices${priceChoice()}`}>See typical asking prices</Link></p>

      <h2 className="nds-sr-only">Results</h2>
      {results && (results.data.length ? (
        <PropertyGrid listings={results.data} />
      ) : (
        <div className="h-empty">
          <h3>{filtered ? 'No properties match' : 'No properties are listed yet'}</h3>
          {filtered && <p>Try a wider price range, another location or fewer features.</p>}
          {filtered && <Button variant="outline" onClick={clear}>Show all properties</Button>}
        </div>
      ))}
    </div>
  );
}
