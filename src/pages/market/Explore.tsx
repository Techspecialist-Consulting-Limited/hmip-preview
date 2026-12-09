import { Link, useSearchParams } from 'react-router';
import { datasetOf } from '../../data/market/datasets';
import { indicators } from '../../data/market/indicators';
import { areaById, areasOf, formatValue, observationCsv, select, yearsOf, type Indicator, type Observation } from '../../domain/indicators';
import type { PlaceRow } from '../../domain/explore';
import { STATES_BY_ZONE } from '../../domain/places';
import { LineChart } from '../../ui/charts';
import { downloadCsv, SourceLine } from '../../ui/data';
import { BarChart } from '../../ui/dataset/BarChart';
import { ChartPanel } from '../../ui/dataset/ChartPanel';
import { Segmented } from '../../ui/dataset/Segmented';
import { PlaceFilter } from '../../ui/dataset/StateFilter';
import { usePageTitle } from '../../ui/hooks';
import { Select } from '../../ui/Select';

const categoriesOf = (list: Indicator[]) => [...new Set(list.map((i) => i.category))];

/** Statements that follow from the figures chosen. They state no cause the source does not state. */
function findingsOf(indicator: Indicator, rows: Observation[], areas: string[], from: number, to: number): string[] {
  const out: string[] = [];
  const text = (v: number) => formatValue(v, indicator.unit);
  if (from !== to && areas.length) {
    for (const a of areas.slice(0, 3)) {
      const own = rows.filter((r) => r.area === a).sort((x, y) => x.year - y.year);
      if (own.length > 1) out.push(`${areaById(a).name}: ${text(own[0]!.value)} in ${own[0]!.period} and ${text(own.at(-1)!.value)} in ${own.at(-1)!.period}.`);
    }
  } else {
    const ordered = [...rows].sort((x, y) => y.value - x.value);
    if (ordered.length > 1) out.push(`${areaById(ordered[0]!.area).name} is highest at ${text(ordered[0]!.value)}, and ${areaById(ordered.at(-1)!.area).name} is lowest at ${text(ordered.at(-1)!.value)}.`);
    else if (ordered[0]) out.push(`${areaById(ordered[0].area).name}: ${text(ordered[0].value)}.`);
  }
  return out;
}

export function ExploreData() {
  usePageTitle('Explore housing data');
  return <IndicatorExplorer options={indicators} />;
}

/**
 * Chart, table and findings for one housing figure. On its own page every figure is offered; inside a dataset
 * only the dataset's figures are, and the address keeps the dataset's other choices.
 */
export function IndicatorExplorer({ options, embedded }: { options: Indicator[]; embedded?: boolean }) {
  // The whole choice lives in the address, so it can be shared and revisited.
  const [params, setParams] = useSearchParams();
  const indicator = options.find((i) => i.id === params.get('indicator')) ?? options.find((i) => i.id === 'electricity') ?? options[0]!;
  const { areas, from, to, rows } = select(indicator, {
    areas: params.getAll('area'),
    from: Number(params.get('from')),
    to: Number(params.get('to')),
  });
  const years = yearsOf(indicator);
  const trend = years.length > 1;
  const available = areasOf(indicator);
  const comparable = rows.length > 1;
  const view = params.get('view') === 'table' ? 'table' : 'chart';

  function set(key: string, values: string[]) {
    const next = new URLSearchParams(params);
    next.set('indicator', indicator.id);
    next.delete(key);
    values.forEach((v) => next.append(key, v));
    setParams(next, { replace: true });
  }

  const period = from === to ? rows[0]!.period : `${from} to ${to}`;
  const measure = { key: 'v', label: indicator.name, format: indicator.unit.startsWith('percent') ? ('percent' as const) : ('count' as const), noun: indicator.unit };
  const barRows: PlaceRow[] = [...rows]
    .sort((a, b) => b.value - a.value)
    .map((r) => ({ place: areaById(r.area).name, cells: { v: { status: 'reported' as const, value: r.value, original: String(r.value) } } }));
  const statements = findingsOf(indicator, rows, areas, from, to);
  const source = <SourceLine indicator={indicator} period={period} />;

  return (
    <>
      <div className="h-toolbar" role="group" aria-label="Choose what to explore">
        <Select id="indicator" name="indicator" label="What to explore" value={indicator.id} onChange={(e) => {
          const next = new URLSearchParams(params);
          next.set('indicator', e.target.value);
          ['area', 'from', 'to'].forEach((k) => next.delete(k));
          setParams(next, { replace: true });
        }}>
          {categoriesOf(options).map((c) => (
            <optgroup key={c} label={c}>
              {options.filter((i) => i.category === c).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
            </optgroup>
          ))}
        </Select>
        {trend && (
          <>
            <Select id="from" name="from" label="From year" value={String(from)} onChange={(e) => set('from', [e.target.value])}>
              {years.filter((y) => y <= to).map((y) => <option key={y}>{y}</option>)}
            </Select>
            <Select id="to" name="to" label="To year" value={String(to)} onChange={(e) => set('to', [e.target.value])}>
              {years.filter((y) => y >= from).map((y) => <option key={y}>{y}</option>)}
            </Select>
          </>
        )}
        {available.length > 1 && (
          <PlaceFilter
            label="Areas"
            options={available.map((a) => a.name)}
            selected={areas.map((a) => areaById(a).name)}
            empty="Choose areas"
            onChange={(names) => set('area', available.filter((a) => names.includes(a.name)).map((a) => a.id))}
          />
        )}
        {comparable && (
          <div className="h-field">
            <span className="h-field__label">Show as</span>
            <Segmented label="Show as" value={view} options={[{ value: 'chart', label: 'Chart' }, { value: 'table', label: 'Table' }]} onChange={(v) => set('view', [v])} />
          </div>
        )}
      </div>

      <div className="h-ds__grid">
        <ChartPanel
          title={indicator.name}
          meta={`${period}. ${areas.length} ${areas.length === 1 ? 'area' : 'areas'} shown.`}
          source={source}
          scope={undefined}
        >
          {() =>
            !comparable ? (
              <p className="h-dsum__figure">{formatValue(rows[0]!.value, indicator.unit)}</p>
            ) : view === 'table' ? (
              <DataTable indicator={indicator} rows={rows} areas={areas} />
            ) : trend && from !== to ? (
              <LineChart rows={rows} unit={indicator.unit} label={indicator.name} height={340} />
            ) : (
              <BarChart rows={barRows} series={[{ key: 'v', measure }]} placeLabel="Area" period={period} scaleMax={indicator.unit.startsWith('percent') ? 100 : undefined} unit={indicator.name} format={(v) => formatValue(v, indicator.unit)} />
            )
          }
        </ChartPanel>
        <aside className="h-side" aria-label="About this figure">
          <section className="h-panel">
            <h2>What this shows</h2>
            <p>{indicator.definition}</p>
            {statements.length > 0 && <ul>{statements.map((t) => <li key={t}>{t}</li>)}</ul>}
          </section>
          <section className="h-panel">
            <h2>Source</h2>
            <p>{indicator.source.organisation}. {indicator.reference}.</p>
            <p className="h-side__totals">Published or updated {indicator.source.published}. Licence: {indicator.source.licence}.</p>
            <div className="h-side__actions">
              <button type="button" className="h-btn h-btn--outline h-btn--small" onClick={() => downloadCsv(`hmip-${indicator.id}`, observationCsv([{ indicator, rows }]))}>Download this view (CSV)</button>
              {!embedded && <Link className="nds-link" to={`/market/data-bank/${datasetOf(indicator.id)!.id}`}>Open the dataset</Link>}
            </div>
          </section>
        </aside>
      </div>

      <div className="h-explore-notes">
        {available.some((a) => a.level === 'Zone') && (
          <details className="h-details">
            <summary>States in each zone</summary>
            <dl className="h-facts">
              {Object.entries(STATES_BY_ZONE).map(([zone, states]) => (
                <div key={zone}><dt>{zone}</dt><dd>{states.join(', ')}</dd></div>
              ))}
            </dl>
          </details>
        )}
        <details className="h-details">
          <summary>How this figure is produced</summary>
          <p>{indicator.notes}</p>
          <dl className="h-facts">
            <div><dt>Type of figure</dt><dd>{indicator.source.kind}</dd></div>
            <div><dt>Publication</dt><dd><a href={indicator.source.url} target="_blank" rel="noreferrer">{indicator.source.title}</a></dd></div>
            <div><dt>Copied to HMIP</dt><dd>{indicator.source.retrieved}</dd></div>
          </dl>
        </details>
      </div>
    </>
  );
}

function DataTable({ indicator, rows, areas }: { indicator: Indicator; rows: Observation[]; areas: string[] }) {
  const periods = [...new Map(rows.map((r) => [r.year, r.period]))].sort((a, b) => b[0] - a[0]);
  return (
    <div className="h-table" tabIndex={0} role="region" aria-label={`${indicator.name}, table`}>
      <table>
        <caption className="nds-sr-only">{indicator.name}</caption>
        <thead>
          <tr>
            <th scope="col">Year</th>
            {areas.map((a) => <th key={a} scope="col">{areaById(a).name}</th>)}
          </tr>
        </thead>
        <tbody>
          {periods.map(([year, period]) => (
            <tr key={year}>
              <th scope="row">{period}</th>
              {areas.map((a) => {
                const found = rows.find((r) => r.year === year && r.area === a);
                return <td key={a}>{found ? formatValue(found.value, indicator.unit) : 'Not published'}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
