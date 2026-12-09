import { Select } from '../../ui/Select';
import { Button } from '@nigerian-design-system/react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router';
import { datasetById, datasets } from '../../data/market/datasets';
import { dataService, type CatalogueEntry } from '../../services/dataService';
import { useAsync, useMediaQuery, usePageTitle } from '../../ui/hooks';
import { REPORTS } from '../../data/reports';
import { IndicatorDataset } from './IndicatorDataset';
import { RecordDataset } from './RecordDataset';
import { NotFound } from '../NotFound';

const PAGE = 8;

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
  const wide = useMediaQuery('(min-width: 1024px)');
  const [shown, setShown] = useState(PAGE);
  useEffect(() => setShown(PAGE), [params.toString()]);
  const loaded = useAsync(() => dataService.catalogue(), 'catalogue');
  const all = loaded?.data ?? [];

  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean);
  const year = Number(get('year')) || 0;
  const FACETS = { category: (d: CatalogueEntry) => d.category, source: (d: CatalogueEntry) => d.organisation, coverage: (d: CatalogueEntry) => d.coverage } as const;
  type Facet = keyof typeof FACETS;
  /** Whether an entry fits every choice except, optionally, one facet. That is how each option's count is worked out. */
  const fits = (d: CatalogueEntry, skip?: Facet) => {
    const text = [d.title, d.originalTitle, d.summary, d.category, d.organisation, d.coverage].join(' ').toLowerCase();
    return (
      (Object.keys(FACETS) as Facet[]).every((f) => f === skip || !get(f) || FACETS[f](d) === get(f)) &&
      (!year || (d.firstYear <= year && year <= d.lastYear)) &&
      words.every((w) => text.includes(w))
    );
  };
  const found = all.filter((d) => fits(d)).sort(sorters[(SORTS.find(([k]) => k === get('sort'))?.[0] ?? 'featured') as Sort]);
  const options = (f: Facet) => {
    const counts = new Map<string, number>();
    all.filter((d) => fits(d, f)).forEach((d) => counts.set(FACETS[f](d), (counts.get(FACETS[f](d)) ?? 0) + 1));
    all.forEach((d) => counts.has(FACETS[f](d)) || counts.set(FACETS[f](d), 0));
    return [...counts].sort((x, y) => x[0].localeCompare(y[0]));
  };
  const years = [...new Set(all.flatMap((d) => Array.from({ length: Math.min(d.lastYear - d.firstYear + 1, 40) }, (_, i) => d.firstYear + i)))].sort((a, b) => b - a);
  const applied = [
    get('q') && ['q', `“${get('q')}”`],
    get('category') && ['category', get('category')],
    get('source') && ['source', get('source')],
    get('coverage') && ['coverage', get('coverage')],
    year && ['year', `Covers ${year}`],
  ].filter(Boolean) as [string, string][];
  const ways = (d: CatalogueEntry) => (d.kind === 'external' ? ['Held by the publisher'] : [...(d.kind === 'table' ? ['Chart', 'Table'] : ['Chart']), ...d.formats]);

  const filters = (
    <div className="h-facets">
      {([['category', 'Subject'], ['source', 'Publisher'], ['coverage', 'Area covered']] as [Facet, string][]).map(([f, legend]) => (
        <fieldset key={f} className="h-facet">
          <legend>{legend}</legend>
          <label><input type="radio" name={f} checked={!get(f)} onChange={() => set(f, '')} /><span>All</span></label>
          {options(f).map(([value, n]) => (
            <label key={value} className={n ? undefined : 'is-empty'}>
              <input type="radio" name={f} checked={get(f) === value} disabled={!n && get(f) !== value} onChange={() => set(f, value)} />
              <span>{value}</span><small>{n}</small>
            </label>
          ))}
        </fieldset>
      ))}
      <Select id="year" name="year" label="Year covered" value={get('year')} onChange={(e) => set('year', e.target.value)}>
        <option value="">Any year</option>
        {years.map((y) => <option key={y}>{y}</option>)}
      </Select>
    </div>
  );

  return (
    <div className="h-catalogue">
      <aside className="h-catalogue__side" aria-label="Filters">
        <details className="h-catalogue__filters" open={wide || undefined}>
          <summary>Filters{applied.length ? ` (${applied.length})` : ''}</summary>
          {filters}
        </details>
      </aside>
      <div className="h-catalogue__main">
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
            <ul className="h-dlist">
              {found.slice(0, shown).map((d) => (
                <li key={d.id}>
                  <div className="h-dlist__main">
                    <p className="h-dlist__kind">{d.category}{d.illustrative ? ' · Illustrative figures' : ''}</p>
                    <h2><Link to={`/market/data-bank/${d.id}`}>{d.title}</Link></h2>
                    <p>{d.summary}</p>
                    <p className="h-dlist__meta">{d.organisation}. {d.period}. {d.coverage.replace(/[.]$/, "")}.</p>
                  </div>
                  <ul className="h-dlist__ways" aria-label="What you can do">
                    {ways(d).map((w) => <li key={w}>{w}</li>)}
                  </ul>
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
        <p className="h-catalogue__more">Looking for reports? <Link className="nds-link" to="/resources">Research and publications</Link></p>
      </div>
    </div>
  );
}

function TableDatasetDetail({ id }: { id: string }) {
  const found = useAsync(() => dataService.table(id), `table-${id}`);
  const catalogue = useAsync(() => dataService.catalogue(), 'catalogue');
  const d = found?.data;
  usePageTitle(d?.title);
  if (!found) return <div className="h-pending" aria-busy="true" />;
  if (!d) return <NotFound />;
  const entries = catalogue?.data ?? [];
  const related = d.related.datasets.flatMap((rid) => entries.find((e) => e.id === rid) ?? []);
  const reports = d.related.reports.flatMap((rid) => REPORTS.filter((r) => r.id === rid));

  const links = [
    ...reports.map((r) => ({ id: r.id, title: r.title, summary: r.summary, to: `/resources/reports/${r.id}`, kind: 'Research' })),
    ...related.map((r) => ({ id: r.id, title: r.title, summary: r.summary, to: `/market/data-bank/${r.id}`, kind: 'Dataset' })),
  ].slice(0, 3);
  return <RecordDataset dataset={d} related={links} />;
}

export function DatasetDetail() {
  const id = useParams().id ?? '';
  const dataset = datasetById(id);
  if (dataset) {
    const links = datasets
      .filter((x) => x.id !== dataset.id && x.category === dataset.category)
      .slice(0, 3)
      .map((x) => ({ id: x.id, title: x.title, summary: x.summary, to: `/market/data-bank/${x.id}`, kind: 'Dataset' }));
    return <IndicatorDataset dataset={dataset} related={links} />;
  }
  return <TableDatasetDetail id={id} />;
}
