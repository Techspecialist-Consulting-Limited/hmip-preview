import { Button, Select, TextInput } from '@nigerian-design-system/react';
import { Link, useParams, useSearchParams } from 'react-router';
import { datasetById, datasets, type Dataset } from '../../data/market/datasets';
import { indicatorById } from '../../data/market/indicators';
import { areaById, areasOf, formatValue, observationCsv, yearsOf, type Indicator } from '../../domain/indicators';
import { downloadCsv } from '../../ui/data';
import { usePageTitle } from '../../ui/hooks';
import { NotFound } from '../NotFound';

const members = (d: Dataset): Indicator[] => d.indicatorIds.map((id) => indicatorById(id)!);

function periods(d: Dataset): string {
  const all = members(d).flatMap((i) => i.observations);
  if (!all.length) return '2023/24';
  const sorted = [...all].sort((a, b) => a.year - b.year);
  const [first, last] = [sorted[0]!.period, sorted[sorted.length - 1]!.period];
  return first === last ? first : `${first} to ${last}`;
}

export function DataBank() {
  usePageTitle('Data bank');
  const [params, setParams] = useSearchParams();
  const get = (key: string) => params.get(key) ?? '';
  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const words = get('q').toLowerCase().split(/\s+/).filter(Boolean);
  const found = datasets.filter((d) => {
    const text = [d.title, d.summary, d.category, d.source.organisation, ...members(d).flatMap((i) => [i.name, i.definition])].join(' ').toLowerCase();
    return (!get('category') || d.category === get('category')) && (!get('source') || d.source.organisation === get('source')) && words.every((w) => text.includes(w));
  });
  const choices = (values: string[]) => [...new Set(values)].map((v) => <option key={v}>{v}</option>);

  return (
    <>
      <h1>Data bank</h1>
      <p className="h-lead">Housing figures you can read and download.</p>
      <form className="h-controls" role="search" aria-label="Find a dataset" onSubmit={(e) => e.preventDefault()}>
        <TextInput id="q" name="q" type="search" label="Search" value={get('q')} onChange={(e) => set('q', e.target.value)} />
        <Select id="category" name="category" label="Subject" value={get('category')} onChange={(e) => set('category', e.target.value)}>
          <option value="">All subjects</option>
          {choices(datasets.map((d) => d.category))}
        </Select>
        <Select id="source" name="source" label="Publisher" value={get('source')} onChange={(e) => set('source', e.target.value)}>
          <option value="">All publishers</option>
          {choices(datasets.map((d) => d.source.organisation))}
        </Select>
      </form>
      <p role="status">{found.length} {found.length === 1 ? 'dataset' : 'datasets'}</p>
      {found.length ? (
        <ul className="h-datasets">
          {found.map((d) => (
            <li key={d.id}>
              <h2><Link to={`/market/data-bank/${d.id}`}>{d.title}</Link></h2>
              <p>{d.summary}</p>
              <p className="h-source">{d.source.organisation}, {periods(d)}. {d.access ? 'Held by the publisher.' : 'CSV download.'}</p>
            </li>
          ))}
        </ul>
      ) : (
        <div className="h-empty">
          <p>No dataset matches. Try another word or subject.</p>
          <Button variant="outline" onClick={() => setParams({}, { replace: true })}>Clear search</Button>
        </div>
      )}
      <p>
        Looking for reports? <Link className="nds-link" to="/resources">Research and publications</Link>
      </p>
    </>
  );
}

const PREVIEW = 8;

export function DatasetDetail() {
  const dataset = datasetById(useParams().id ?? '');
  usePageTitle(dataset?.title ?? 'Dataset not found');
  if (!dataset) return <NotFound />;
  const included = members(dataset);
  const series = included.map((indicator) => ({ indicator, rows: indicator.observations }));
  const total = series.reduce((n, s) => n + s.rows.length, 0);
  const rows = series
    .flatMap(({ indicator, rows: own }) => own.map((o) => ({ indicator, o })))
    .sort((a, b) => b.o.year - a.o.year);
  const { source } = dataset;

  return (
    <article>
      <p><Link className="nds-link" to="/market/data-bank">All datasets</Link></p>
      <h1>{dataset.title}</h1>
      <p className="h-lead">{dataset.summary}</p>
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
        <div><dt>Years covered</dt><dd>{periods(dataset)}</dd></div>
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
  );
}
