import type { TableDataset } from '../../domain/tables';

/** Everything about where the figures came from and what they leave out, in one place. */
export function AboutData({ dataset: d }: { dataset: TableDataset }) {
  const { source } = d;
  return (
    <div className="h-about">
      <section aria-labelledby="ab-info">
        <h2 id="ab-info">Dataset information</h2>
        <dl className="h-facts h-facts--meta">
          <div><dt>Publisher</dt><dd>{source.organisation}</dd></div>
          {d.originalTitle && <div><dt>Original dataset title</dt><dd>{d.originalTitle}</dd></div>}
          <div><dt>Reporting period</dt><dd>{d.periods.length > 1 ? `${d.periods[0]} to ${d.periods.at(-1)}` : d.periods[0]}</dd></div>
          <div><dt>Area covered</dt><dd>{d.coverage}</dd></div>
          <div><dt>Published</dt><dd>{source.published}{source.publishedNote ? `. ${source.publishedNote}` : ''}</dd></div>
          {d.files.length > 0 && <div><dt>Original file</dt><dd>{d.files.map((f) => `${f.label} (${f.format})`).join(', ')}</dd></div>}
          <div><dt>Licence and use</dt><dd>{source.licence}</dd></div>
        </dl>
      </section>
      <div className="h-about__cols">
        <section aria-labelledby="ab-how">
          <h2 id="ab-how">How the figures were prepared</h2>
          <ul>{d.methodology.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
        <section aria-labelledby="ab-covers">
          <h2 id="ab-covers">What this data covers</h2>
          <ul>{(d.covers ?? [d.description]).map((t) => <li key={t}>{t}</li>)}</ul>
          <h2 id="ab-not">What this data does not cover</h2>
          <ul>{d.limitations.map((t) => <li key={t}>{t}</li>)}</ul>
        </section>
      </div>
    </div>
  );
}
