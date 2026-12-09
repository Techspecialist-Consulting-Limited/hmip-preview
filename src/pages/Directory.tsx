import { Select } from '../ui/Select';
import { TextInput } from '@nigerian-design-system/react';
import { useSearchParams } from 'react-router';
import { organisations, ORGANISATION_GROUPS } from '../data/organisations';
import { usePageTitle } from '../ui/hooks';
import { PageHero } from '../ui/PageHero';

export function Directory() {
  usePageTitle('Directory');
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const group = params.get('category') ?? '';
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const found = organisations.filter(
    (o) => (!group || o.group === group) && `${o.name} ${o.short} ${o.role} ${o.group}`.toLowerCase().includes(q.trim().toLowerCase()),
  );

  return (
    <>
      <PageHero overlap title="Housing market directory" lead="Find the lenders, regulators, developers and agencies that work in Nigeria’s housing market." />
      <div className="nds-container h-searchwrap">
        <div className="h-searchpanel">
      <form className="h-filters" role="search" onSubmit={(e) => e.preventDefault()}>
        <TextInput id="q" name="q" label="Search organisations" value={q} onChange={(e) => set('q', e.target.value)} />
        <Select id="category" name="category" label="Category" value={group} onChange={(e) => set('category', e.target.value)}>
          <option value="">All categories</option>
          {ORGANISATION_GROUPS.map((g) => <option key={g}>{g}</option>)}
        </Select>
      </form>
        </div>
      </div>
      <div className="h-body nds-container">
      <p className="h-count" role="status">{found.length} {found.length === 1 ? 'organisation' : 'organisations'}</p>
      {found.length ? (
        ORGANISATION_GROUPS.filter((g) => found.some((o) => o.group === g)).map((g) => (
          <section key={g} aria-labelledby={`group-${g.replaceAll(' ', '-')}`}>
            <h2 id={`group-${g.replaceAll(' ', '-')}`} className="h-subheading">{g}</h2>
            <ul className="h-directory">
              {found.filter((o) => o.group === g).map((o) => (
                <li key={o.name}>
                  <div>
                    <h3>{o.name}</h3>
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
          </section>
        ))
      ) : (
        <p className="h-lead">No organisation matches. Try a shorter search or another category.</p>
      )}
      </div>
    </>
  );
}
