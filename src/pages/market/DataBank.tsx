import { Select } from '../../ui/Select';
import { Button, TextInput } from '@nigerian-design-system/react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { datasetById, type Dataset } from '../../data/market/datasets';
import { indicatorById } from '../../data/market/indicators';
import { areaById, areasOf, formatValue, observationCsv, yearsOf, type Indicator } from '../../domain/indicators';
import { dataService, type CatalogueEntry } from '../../services/dataService';
import { downloadCsv } from '../../ui/data';
import { useAsync, usePageTitle } from '../../ui/hooks';
import { REPORTS } from '../../data/reports';
import { PageHero } from '../../ui/PageHero';
import { TableExplorer } from '../../ui/TableExplorer';
import { NotFound } from '../NotFound';

const members = (d: Dataset): Indicator[] => d.indicatorIds.map((id) => indicatorById(id)!);
const PAGE = 8;

function periodOf(d: Dataset): string {
  const all = members(d).flatMap((i) => i.observations);
  if (!all.length) return '2023/24';
  const sorted = [...all].sort((a, b) => a.year - b.year);
  const [first, last] = [sorted[0]!.period, sorted[sorted.length - 1]!.period];
  return first === last ? first : `${first} to ${last}`;
}

type Sort = 'featured' | 'newest' | 'title' | 'period';
const SORTS: [Sort, string][] = [['featured', 'Featured'], ['newest', 'Most recently published'], ['period', 'Latest reporting period'], ['title', 'Title, A to Z']];
const weight = (d: CatalogueEntry) => (d.illustrative ? 2 : d.kind === 'table' ? 0 : 1);
const sorters: Record<Sort, (a: CatalogueEntry, b: CatalogueEntry) => number> = {
  featured: (a, b) => weight(a) - weight(b) || b.published.localeCompare(a.published) || a.title.localeCompare(b.title),
  newest: (a, b) => b.published.localeCompare(a.published) || a.title.localeCompare(b.title),
  period: (a, b) => b.lastYear - a.lastYear || a.title.localeCompare(b.title),
  title: (a, b) => a.title.localeCompare(b.title),
};

export function DataBank() {
  usePageTitle('Data Bank');
  const [params, setParams] = useSearchParams();
  const get = (key: string) => params.get(key) ?? '';
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [params.toString()]);
  const loaded = useAsync(() => dataService.catalogue(), 'catalogue');
  const all = loaded?.data ?? [];

  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean);
  const year = Number(get('year')) || 0;
  const found = all
    .filter((d) => {
      const text = [d.title, d.originalTitle, d.summary, d.category, d.organisation, d.coverage].join(' ').toLowerCase();
      return (
        (!get('category') || d.category === get('category')) &&
        (!get('source') || d.organisation === get('source')) &&
        (!get('coverage') || d.coverage === get('coverage')) &&
        (!year || (d.firstYear <= year && year <= d.lastYear)) &&
        words.every((w) => text.includes(w))
      );
    })
    .sort(sorters[(SORTS.find(([k]) => k === get('sort'))?.[0] ?? 'featured') as Sort]);
  const choices = (values: string[]) => [...new Set(values)].sort().map((v) => <option key={v}>{v}</option>);
  const years = [...new Set(all.flatMap((d) => Array.from({ length: Math.min(d.lastYear - d.firstYear + 1, 40) }, (_, i) => d.firstYear + i)))].sort((a, b) => b - a);
  const applied = [
    get('q') && ['q', `“${get('q')}”`],
    get('category') && ['category', get('category')],
    get('source') && ['source', get('source')],
    get('coverage') && ['coverage', get('coverage')],
    year && ['year', `Covers ${year}`],
  ].filter(Boolean) as [string, string][];

  return (
    <>
      <form className="h-controls" role="search" aria-label="Find a dataset" onSubmit={(e) => e.preventDefault()}>
        <TextInput id="q" name="q" type="search" label="Search datasets" value={get('q')} onChange={(e) => set('q', e.target.value)} />
        <Select id="category" name="category" label="Subject" value={get('category')} onChange={(e) => set('category', e.target.value)}>
          <option value="">All subjects</option>
          {choices(all.map((d) => d.category))}
        </Select>
        <Select id="source" name="source" label="Publisher" value={get('source')} onChange={(e) => set('source', e.target.value)}>
          <option value="">All publishers</option>
          {choices(all.map((d) => d.organisation))}
        </Select>
        <Select id="coverage" name="coverage" label="Area covered" value={get('coverage')} onChange={(e) => set('coverage', e.target.value)}>
          <option value="">All areas</option>
          {choices(all.map((d) => d.coverage))}
        </Select>
        <Select id="year" name="year" label="Year covered" value={get('year')} onChange={(e) => set('year', e.target.value)}>
          <option value="">Any year</option>
          {years.map((y) => <option key={y}>{y}</option>)}
        </Select>
      </form>
      <div className="h-results-bar">
        <p role="status">{loaded && `${found.length} ${found.length === 1 ? 'dataset' : 'datasets'}`}</p>
        <Select id="sort" name="sort" label="Sort by" value={get('sort') || 'featured'} onChange={(e) => set('sort', e.target.value)}>
          {SORTS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
        </Select>
      </div>
      {applied.length > 0 && (
        <ul className="h-applied" aria-label="Applied filters">
          {applied.map(([key, label]) => (
            <li key={key}>
              <Button variant="outline" size="sm" aria-label={`Remove filter: ${label}`} onClick={() => set(key, '')}>{label}<span aria-hidden="true"> ×</span></Button>
            </li>
          ))}
          <li><Button variant="tertiary" size="sm" onClick={() => setParams({}, { replace: true })}>Clear all</Button></li>
        </ul>
      )}
      {loaded && (found.length ? (
        <>
          <ul className="h-datasets">
            {found.slice(0, shown).map((d) => (
              <li key={d.id}>
                <h2><Link to={`/market/data-bank/${d.id}`}>{d.title}</Link></h2>
                <p>{d.summary}</p>
                <p className="h-source">
                  {d.organisation}, {d.period}. {d.coverage}. {d.formats.length ? `Download: ${d.formats.join(', ')}.` : 'Held by the publisher.'}
                </p>
              </li>
            ))}
          </ul>
          {found.length > shown && (
            <div className="h-more">
              <p role="status">Showing {shown} of {found.length} datasets</p>
              <Button variant="outline" onClick={() => setShown(shown + PAGE)}>Show more datasets</Button>
            </div>
          )}
        </>
      ) : (
        <div className="h-empty">
          <p>No dataset matches. Try another word or remove a filter.</p>
          <Button variant="outline" onClick={() => setParams({}, { replace: true })}>Clear all filters</Button>
        </div>
      ))}
      <p>
        Looking for reports? <Link className="nds-link" to="/resources">Research and publications</Link>
      </p>
    </>
  );
}

function TableDatasetDetail({ id }: { id: string }) {
  const found = useAsync(() => dataService.table(id), `table-${id}`);
  const catalogue = useAsync(() => dataService.catalogue(), 'catalogue');
  const d = found?.data;
  usePageTitle(d?.title);
  if (!found) return null;
  if (!d) return <NotFound />;
  const { source } = d;
  const entries = catalogue?.data ?? [];
  const related = d.related.datasets.flatMap((rid) => entries.find((e) => e.id === rid) ?? []);
  const reports = d.related.reports.flatMap((rid) => REPORTS.filter((r) => r.id === rid));

  return (
    <>
    <PageHero title={d.title} lead={d.description} />
    <article className="h-body nds-container h-dataset">
      <p><Link className="nds-link" to="/market/data-bank">All datasets</Link></p>
      {d.illustrative && <p className="h-note">Illustrative figures for demonstration. They are not official statistics.</p>}
      <dl className="h-facts h-facts--meta">
        <div><dt>Publisher</dt><dd>{source.organisation}</dd></div>
        {d.originalTitle && <div><dt>Original title</dt><dd>{d.originalTitle}</dd></div>}
        <div><dt>Reporting period</dt><dd>{d.periods.length > 1 ? `${d.periods[0]} to ${d.periods.at(-1)}` : d.periods[0]}</dd></div>
        <div><dt>Area covered</dt><dd>{d.coverage}</dd></div>
        <div><dt>Published</dt><dd>{source.published}{source.publishedNote ? `. ${source.publishedNote}` : ''}</dd></div>
        <div><dt>Licence</dt><dd>{source.licence}</dd></div>
      </dl>

      <TableExplorer dataset={d} />

      <section aria-labelledby="about">
        <h2 id="about">About these figures</h2>
        <h3>How they were prepared</h3>
        <ul>{d.methodology.map((t) => <li key={t}>{t}</li>)}</ul>
        <h3>What they cannot show</h3>
        <ul>{d.limitations.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      {(related.length > 0 || reports.length > 0) && (
        <section aria-labelledby="related">
          <h2 id="related">Related data and research</h2>
          <ul className="h-links">
            {reports.map((r) => <li key={r.id}><Link to={`/resources/reports/${r.id}`}>{r.title}</Link><p>{r.summary}</p></li>)}
            {related.map((r) => <li key={r.id}><Link to={`/market/data-bank/${r.id}`}>{r.title}</Link><p>{r.summary}</p></li>)}
          </ul>
        </section>
      )}
    </article>
    </>
  );
}

const PREVIEW = 8;

function IndicatorDetail({ dataset }: { dataset: Dataset }) {
  usePageTitle(dataset.title);
  const included = members(dataset);
  const series = included.map((indicator) => ({ indicator, rows: indicator.observations }));
  const total = series.reduce((n, s) => n + s.rows.length, 0);
  const rows = series
    .flatMap(({ indicator, rows: own }) => own.map((o) => ({ indicator, o })))
    .sort((a, b) => b.o.year - a.o.year);
  const { source } = dataset;

  return (
    <>
    <PageHero title={dataset.title} lead={dataset.summary} />
    <article className="h-body nds-container">
      <p><Link className="nds-link" to="/market/data-bank">All datasets</Link></p>
      {dataset.access ? (
        <>
          <p>{dataset.access.terms}</p>
          <p><a className="nds-link" href={dataset.access.url} target="_blank" rel="noreferrer">{dataset.access.label}</a></p>
        </>
      ) : (
        <Button onClick={() => downloadCsv(`hmip-${dataset.id}`, observationCsv(series))}>Download CSV ({total} rows)</Button>
      )}

      <dl className="h-facts h-facts--meta">
        <div><dt>Publisher</dt><dd>{source.organisation}</dd></div>
        <div><dt>Publication</dt><dd><a href={source.url} target="_blank" rel="noreferrer">{source.title}</a></dd></div>
        <div><dt>Type of figure</dt><dd>{source.kind}</dd></div>
        <div><dt>Years covered</dt><dd>{periodOf(dataset)}</dd></div>
        {included.length > 0 && (
          <div><dt>Areas covered</dt><dd>{[...new Set(included.flatMap((i) => areasOf(i).map((a) => a.level)))].join(', ')}</dd></div>
        )}
        <div><dt>Published or updated</dt><dd>{source.published}</dd></div>
        <div><dt>Copied to HMIP</dt><dd>{source.retrieved}</dd></div>
        <div><dt>Licence</dt><dd>{source.licence}</dd></div>
      </dl>

      {included.length > 0 && (
        <>
          <h2>What it contains</h2>
          <ul className="h-datasets">
            {included.map((i) => (
              <li key={i.id}>
                <h3><Link to={`/market/data?indicator=${i.id}`}>{i.name}</Link></h3>
                <p>{i.definition}</p>
                <details className="h-details">
                  <summary>Method and limits</summary>
                  <p>{i.notes}</p>
                  <p className="h-source">{i.reference}. {yearsOf(i).length} {yearsOf(i).length === 1 ? 'year' : 'years'} of figures.</p>
                </details>
              </li>
            ))}
          </ul>

          <h2>Preview</h2>
          <div className="h-table" tabIndex={0} role="region" aria-label="Preview of the data">
            <table>
              <thead>
                <tr><th scope="col">Figure</th><th scope="col">Area</th><th scope="col">Year</th><th scope="col">Value</th></tr>
              </thead>
              <tbody>
                {rows.slice(0, PREVIEW).map(({ indicator, o }) => (
                  <tr key={`${indicator.id}-${o.area}-${o.year}`}>
                    <th scope="row">{indicator.name}</th>
                    <td>{areaById(o.area).name}</td>
                    <td>{o.period}</td>
                    <td>{formatValue(o.value, indicator.unit)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {total > PREVIEW && <p className="h-source">{PREVIEW} of {total} rows. The download has them all.</p>}
        </>
      )}
    </article>
    </>
  );
}

export function DatasetDetail() {
  const id = useParams().id ?? '';
  const dataset = datasetById(id);
  if (dataset) return <IndicatorDetail dataset={dataset} />;
  return <TableDatasetDetail id={id} />;
}
