import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router';
import type { Dataset } from '../../data/market/datasets';
import { indicatorById } from '../../data/market/indicators';
import { areaById, areasOf, formatValue, latest, observationCsv, toCsv, yearsOf, type Indicator } from '../../domain/indicators';
import { downloadCsv } from '../../ui/data';
import { DatasetHero } from '../../ui/dataset/DatasetHero';
import { DatasetTabs, type TabDef } from '../../ui/dataset/DatasetTabs';
import { DownloadMenu } from '../../ui/dataset/DownloadMenu';
import { CountUp } from '../../ui/motion';
import { Select } from '../../ui/Select';
import { usePageTitle } from '../../ui/hooks';
import { IndicatorExplorer } from './Explore';
import type { Related } from './RecordDataset';

const TABS: TabDef[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'explore', label: 'Explore data' },
  { id: 'table', label: 'Data table' },
  { id: 'about', label: 'About this data' },
];
const PAGE = 15;

const members = (d: Dataset): Indicator[] => d.indicatorIds.map((id) => indicatorById(id)!);
const yearsText = (i: Indicator) => {
  const y = yearsOf(i);
  return y.length > 1 ? `${y[0]} to ${y.at(-1)}` : String(y[0]);
};

/** A dataset made of yearly or survey figures by area: summary, chart, table and method in four views. */
export function IndicatorDataset({ dataset, related }: { dataset: Dataset; related: Related[] }) {
  usePageTitle(dataset.title);
  const [params] = useSearchParams();
  const included = members(dataset);
  const { source } = dataset;
  const tab = TABS.find((t) => t.id === params.get('tab'))?.id ?? 'overview';
  const all = included.flatMap((indicator) => indicator.observations.map((o) => ({ indicator, o })));
  const span = (() => {
    const years = all.map((r) => r.o.year).sort((a, b) => a - b);
    const [a, b] = [all.find((r) => r.o.year === years[0])?.o.period, all.find((r) => r.o.year === years.at(-1))?.o.period];
    return !years.length ? '' : a === b ? a! : `${a} to ${b}`;
  })();

  const hrefFor = (id: string) => {
    const p = new URLSearchParams(params);
    if (id === 'overview') p.delete('tab');
    else p.set('tab', id);
    return `?${p.toString()}`;
  };
  const series = included.map((indicator) => ({ indicator, rows: indicator.observations }));
  const items = dataset.access
    ? [{ label: dataset.access.label, note: 'Opens the publisher’s site', href: dataset.access.url }]
    : [{ label: 'Download full dataset (CSV)', note: `All ${all.length} rows, each with its source`, onSelect: () => downloadCsv(`hmip-${dataset.id}`, observationCsv(series)) }];

  return (
    <>
      <DatasetHero
        title={dataset.title}
        description={dataset.summary}
        source={source.organisation}
        note={span || undefined}
        action={dataset.access ? <a className="h-btn h-btn--light" href={dataset.access.url} target="_blank" rel="noreferrer">Get the data from the publisher</a> : <DownloadMenu items={items} />}
      />
      <div className="h-body nds-container h-ds">
        {dataset.access ? (
          <div className="h-ds__panel">
            <section className="h-panel h-access">
              <h2>How to get this data</h2>
              <p>{dataset.access.terms}</p>
              <p><a className="h-btn h-btn--solid" href={dataset.access.url} target="_blank" rel="noreferrer">{dataset.access.label}</a></p>
            </section>
            <IndicatorAbout dataset={dataset} included={included} />
          </div>
        ) : (
          <>
            <DatasetTabs tabs={TABS} current={tab} hrefFor={hrefFor} />
            <div key={tab} className="h-ds__panel">
              {tab === 'overview' && (
                <>
                  <ul className="h-figures">
                    {included.map((i) => {
                      const national = i.observations.some((o) => o.area === 'NG') ? latest(i, 'NG') : latest(i, areasOf(i)[0]!.id);
                      return (
                        <li key={i.id} className="h-panel h-figure-card">
                          <h2>{i.name}</h2>
                          <p className="h-figure-card__value"><CountUp text={formatValue(national.value, i.unit)} /></p>
                          <p className="h-figure-card__where">{areaById(national.area).name}, {national.period}</p>
                          <p className="h-figure-card__def">{i.definition}</p>
                          <p className="h-figure-card__links">
                            <Link className="nds-link" to={`${hrefFor('explore')}&indicator=${i.id}`}>Chart and compare</Link>
                            <span className="h-muted">{yearsOf(i).length} {yearsOf(i).length === 1 ? 'year' : 'years'} of figures, {yearsText(i)}</span>
                          </p>
                        </li>
                      );
                    })}
                  </ul>
                  {related.length > 0 && (
                    <section className="h-related-data" aria-labelledby="rel">
                      <h2 id="rel">Related data and research</h2>
                      <ul>
                        {related.map((r) => (
                          <li key={r.id}>
                            <p className="h-related-data__kind">{r.kind}</p>
                            <h3><Link className="nds-link" to={r.to}>{r.title}</Link></h3>
                            <p>{r.summary}</p>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
              {tab === 'explore' && <IndicatorExplorer options={included} embedded />}
              {tab === 'table' && <ObservationTable dataset={dataset} included={included} />}
              {tab === 'about' && <IndicatorAbout dataset={dataset} included={included} />}
            </div>
          </>
        )}
      </div>
    </>
  );
}

function ObservationTable({ dataset, included }: { dataset: Dataset; included: Indicator[] }) {
  const [figure, setFigure] = useState('');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const rows = useMemo(
    () =>
      included
        .filter((i) => !figure || i.id === figure)
        .flatMap((indicator) => indicator.observations.map((o) => ({ indicator, o })))
        .filter(({ o }) => areaById(o.area).name.toLowerCase().includes(q.trim().toLowerCase()))
        .sort((a, b) => b.o.year - a.o.year || a.indicator.name.localeCompare(b.indicator.name) || areaById(a.o.area).name.localeCompare(areaById(b.o.area).name)),
    [included, figure, q],
  );
  const pages = Math.max(1, Math.ceil(rows.length / PAGE));
  const at = Math.min(page, pages - 1);
  const csv = () =>
    toCsv([['Figure', 'Area', 'Year', 'Value', 'Unit'], ...rows.map(({ indicator, o }) => [indicator.name, areaById(o.area).name, o.period, o.value, indicator.unit])]);

  return (
    <section className="h-panel h-rtable" aria-label="Data table">
      <div className="h-rtable__tools">
        <label className="h-rtable__search">
          <span>Search areas</span>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} autoComplete="off" />
        </label>
        {included.length > 1 && (
          <Select id="figure" name="figure" label="Figure" value={figure} onChange={(e) => { setFigure(e.target.value); setPage(0); }}>
            <option value="">All figures</option>
            {included.map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
          </Select>
        )}
        <button type="button" className="h-btn h-btn--outline h-btn--small" onClick={() => downloadCsv(`hmip-${dataset.id}-table`, csv())}>Download these rows (CSV)</button>
      </div>
      <p className="h-rtable__count" role="status">{rows.length} rows. Showing {rows.length ? at * PAGE + 1 : 0} to {Math.min(rows.length, (at + 1) * PAGE)}.</p>
      <div className="h-table-wrap" role="region" aria-label="Data table, scrolls sideways on small screens" tabIndex={0}>
        <table className="h-table h-table--records">
          <thead>
            <tr><th scope="col">Figure</th><th scope="col">Area</th><th scope="col">Year</th><th scope="col" className="h-num">Value</th></tr>
          </thead>
          <tbody>
            {rows.slice(at * PAGE, at * PAGE + PAGE).map(({ indicator, o }) => (
              <tr key={`${indicator.id}-${o.area}-${o.year}`}>
                <th scope="row">{indicator.name}</th>
                <td data-label="Area">{areaById(o.area).name}</td>
                <td data-label="Year">{o.period}</td>
                <td data-label="Value" className="h-num">{formatValue(o.value, indicator.unit)}</td>
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={4}>No area matches. Try another word.</td></tr>}
          </tbody>
        </table>
      </div>
      {pages > 1 && (
        <nav className="h-pager" aria-label="Table pages">
          <button type="button" className="h-btn h-btn--outline h-btn--small" disabled={at === 0} onClick={() => setPage(at - 1)}>Previous</button>
          <span>Page {at + 1} of {pages}</span>
          <button type="button" className="h-btn h-btn--outline h-btn--small" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</button>
        </nav>
      )}
    </section>
  );
}

function IndicatorAbout({ dataset, included }: { dataset: Dataset; included: Indicator[] }) {
  const { source } = dataset;
  const levels = [...new Set(included.flatMap((i) => areasOf(i).map((a) => a.level)))];
  return (
    <div className="h-about">
      <section aria-labelledby="ab-info">
        <h2 id="ab-info">Dataset information</h2>
        <dl className="h-facts h-facts--meta">
          <div><dt>Publisher</dt><dd>{source.organisation}</dd></div>
          <div><dt>Publication</dt><dd><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></dd></div>
          <div><dt>Type of figure</dt><dd>{source.kind}</dd></div>
          {levels.length > 0 && <div><dt>Areas covered</dt><dd>{levels.join(', ')}</dd></div>}
          <div><dt>Published or updated</dt><dd>{source.published}</dd></div>
          <div><dt>Copied to HMIP</dt><dd>{source.retrieved}</dd></div>
          <div><dt>Licence and use</dt><dd>{source.licence}</dd></div>
        </dl>
      </section>
      {included.length > 0 && (
        <section aria-labelledby="ab-how">
          <h2 id="ab-how">How each figure is produced</h2>
          <ul className="h-about__methods">
            {included.map((i) => (
              <li key={i.id}>
                <details className="h-details">
                  <summary>{i.name}</summary>
                  <p>{i.notes}</p>
                  <p className="h-source">{i.reference}. {yearsOf(i).length} {yearsOf(i).length === 1 ? 'year' : 'years'} of figures.</p>
                </details>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
