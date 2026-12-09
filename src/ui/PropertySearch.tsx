import { Select } from './Select';
import { Button } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { parseAmount } from '../domain/format';
import { HOMES, PROPERTY_TYPES, TRANSACTIONS } from '../domain/listing';
import { listingService, unique } from '../services/listingService';
import { useAsync } from './hooks';
import { MoneyInput } from './MoneyInput';

/** Homepage search. Hands its choices to the listings page through the address. */
export function PropertySearch() {
  const navigate = useNavigate();
  const [transaction, setTransaction] = useState<string>('For sale');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');
  const [budget, setBudget] = useState('');
  const places = useAsync(() => listingService.facets(), 'facets')?.data.places ?? [];

  function search(event: FormEvent) {
    event.preventDefault();
    const params = new URLSearchParams({ transaction });
    const [key, value] = location.split(':');
    if (key && value) params.set(key, value);
    if (type) params.set('type', type);
    if (parseAmount(budget)) params.set('maxPrice', String(parseAmount(budget)));
    navigate(`/homes?${params}`);
  }

  return (
    <form className="h-search" role="search" aria-label="Find a property" onSubmit={search}>
      <Select id="s-transaction" name="transaction" label="Buy or rent" value={transaction} onChange={(e) => setTransaction(e.target.value)}>
        {TRANSACTIONS.map((t) => <option key={t} value={t}>{t === 'For sale' ? 'Buy' : 'Rent'}</option>)}
      </Select>
      <Select qualify id="s-location" name="location" label="Location" value={location} onChange={(e) => setLocation(e.target.value)}>
        <option value="">Anywhere in Nigeria</option>
        {unique(places.map((p) => p.state)).map((state) => (
          <optgroup key={state} label={state}>
            <option value={`state:${state}`}>All of {state}</option>
            {unique(places.filter((p) => p.state === state).map((p) => p.neighbourhood)).map((n) => (
              <option key={n} value={`neighbourhood:${n}`}>{n}</option>
            ))}
          </optgroup>
        ))}
      </Select>
      <Select id="s-type" name="type" label="Property type" value={type} onChange={(e) => setType(e.target.value)}>
        <option value="">All types</option>
        <option value={HOMES}>Houses and apartments</option>
        {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
      </Select>
      <MoneyInput id="s-budget" label={transaction === 'For rent' ? 'Maximum rent a year' : 'Maximum price'} value={budget} onChange={setBudget} />
      <Button type="submit">Find properties</Button>
    </form>
  );
}
