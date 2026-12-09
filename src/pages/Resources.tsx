import { guides } from '../data/guides';
import { REPORTS } from '../data/reports';
import { publications } from '../data/publications';
import { usePageTitle } from '../ui/hooks';
import { PageHero } from '../ui/PageHero';

export function Resources() {
  usePageTitle('Resources');
  return (
    <>
      <PageHero image="lagos" position="50% 40%" title="Resources" lead="Guides for buyers and publications on housing in Nigeria." />
      <div className="h-body nds-container">
      <section id="reports" aria-labelledby="reports-title">
        <h2 id="reports-title">HMIP research</h2>
        <ul className="h-links">
          {REPORTS.map((r) => (
            <li key={r.id}>
              <a href={`/resources/reports/${r.id}`}>{r.title}</a>
              <p>{r.summary}</p>
            </li>
          ))}
        </ul>
      </section>
      <div className="h-split h-split--top">
        <section id="guides" aria-labelledby="guides-title">
          <h2 id="guides-title">Guides</h2>
          <ul className="h-links">
            {guides.map((g) => (
              <li key={g.slug}>
                <a href={`/resources/${g.slug}`}>{g.title}</a>
                <p>{g.summary}</p>
              </li>
            ))}
          </ul>
        </section>
        <section id="publications" aria-labelledby="research-title">
          <h2 id="research-title">Research and publications</h2>
          <ul className="h-links">
            {publications.map((p) => (
              <li key={p.url}>
                <a href={p.url} target="_blank" rel="noreferrer">{p.title}</a>
                <p>{p.publisher}, {p.date}. {p.summary}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <p className="h-note">For housing figures to view or download, use the <a className="nds-link" href="/market/data-bank">data bank</a>.</p>
      </div>
    </>
  );
}
