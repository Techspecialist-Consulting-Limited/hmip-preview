import { guides } from '../data/guides';
import { publications } from '../data/publications';
import { usePageTitle } from '../ui/hooks';

export function Resources() {
  usePageTitle('Resources');
  return (
    <div className="h-page nds-container">
      <h1>Resources</h1>
      <p>
        Looking for figures? <a className="nds-link" href="/market/data-bank">Open the data bank</a>
      </p>
      <div className="h-split h-split--top">
        <section aria-labelledby="guides-title">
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
        <section aria-labelledby="research-title">
          <h2 id="research-title">Research and publications</h2>
          <ul className="h-links">
            {publications.map((p) => (
              <li key={p.url}>
                <a href={p.url} target="_blank" rel="noreferrer">{p.title}</a>
                <p>{p.publisher}, {p.year}</p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
