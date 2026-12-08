import { Select, TextInput } from '@nigerian-design-system/react';
import { useSearchParams } from 'react-router';
import { organisations, ORGANISATION_GROUPS } from '../data/organisations';
import { usePageTitle } from '../ui/hooks';

export function Directory() {
  usePageTitle('Directory');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const group = params.get('group') ?? '';
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const found = organisations.filter(
    (o) => (!group || o.group === group) && `${o.name} ${o.short} ${o.role}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  return (
    <div className="h-page nds-container">
      <h1>Housing market directory</h1>
      <form className="h-filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <TextInput id="q" name="q" label="Name or work done" value={q} onChange={(e) => set('q', e.target.value)} />
        <Select id="group" name="group" label="Category" value={group} onChange={(e) => set('group', e.target.value)}>
          <option value="">All categories</option>
          {ORGANISATION_GROUPS.map((g) => <option key={g}>{g}</option>)}
        </Select>
      </form>
      <p className="h-count" role="status">{found.length} {found.length === 1 ? 'organisation' : 'organisations'}</p>
      {found.length ? (
        <ul className="h-directory">
          {found.map((o) => (
            <li key={o.name}>
              <div>
                <h2>{o.name}</h2>
                <p>{o.role}</p>
              </div>
              {o.website && (
                <a className="nds-link" href={o.website} target="_blank" rel="noreferrer">
                  Visit website<span className="nds-sr-only"> of {o.name}</span>
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="h-lead">No organisation matches. Try a shorter search or another category.</p>
      )}
    </div>
  );
}
