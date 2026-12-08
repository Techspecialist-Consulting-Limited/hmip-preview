import { loanProgrammes } from '../data/loanProgrammes';
import { photos } from '../data/photos';
import { datasets } from '../data/market/datasets';
import { usePageTitle } from '../ui/hooks';

export function About() {
  usePageTitle('About HMIP');
  const publishers = datasets.map((d) => ({ label: d.source.organisation, url: d.source.id === 'world-bank' ? 'https://data.worldbank.org/?locations=NG' : d.source.url }));
  const all = [...publishers, ...loanProgrammes.map((p) => p.source)];
  const sources = [...new Map(all.map((s) => [s.label, s])).values()];
  const credits = Object.values(photos);
  return (
    <div className="h-page nds-container h-prose">
      <h1>About HMIP</h1>
      <p className="h-lead">
        The Housing Market Information Platform (HMIP) brings property listings, housing data, home loan information and
        guides together in one place.
      </p>
      <p>
        HMIP is a Nigeria Mortgage Refinance Company (NMRC) platform. To contact NMRC, visit{' '}
        <a className="nds-link" href="https://nmrc.com.ng/" target="_blank" rel="noreferrer">nmrc.com.ng</a>.
      </p>
      <h2 id="sources">Data sources</h2>
      <ul>
        {sources.map((s) => (
          <li key={s.label}><a className="nds-link" href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>
        ))}
      </ul>
      <h2>Photographs</h2>
      <ul>
        {credits.map((p) => (
          <li key={p.place}>
            {p.place}: <a className="nds-link" href={p.page} target="_blank" rel="noreferrer">{p.author}, {p.licence}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
