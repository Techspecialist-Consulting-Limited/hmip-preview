import { Button, Checkbox, CheckboxGroup, Select } from '@nigerian-design-system/react';
import { Link, useSearchParams } from 'react-router';
import { datasetOf } from '../../data/market/datasets';
import { indicatorById, indicators } from '../../data/market/indicators';
import { areaById, areasOf, formatValue, observationCsv, select, yearsOf, type Indicator, type Observation } from '../../domain/indicators';
import { STATES_BY_ZONE } from '../../domain/places';
import { Bars, LineChart } from '../../ui/charts';
import { downloadCsv, SourceLine } from '../../ui/data';
import { usePageTitle } from '../../ui/hooks';

const CATEGORIES = [...new Set(indicators.map((i) => i.category))];

export function ExploreData() {
  usePageTitle('Explore housing data');
  // The whole choice lives in the address, so it can be shared and revisited.
  const [params, setParams] = useSearchParams();
  const indicator = indicatorById(params.get('indicator') ?? '') ?? indicatorById('electricity')!;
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

  return (
    <>
      <h1>Explore housing data</h1>
      <p className="h-lead">Choose a figure, compare areas and years, and download the data.</p>
      <div className="h-controls">
        <Select
          id="indicator"
          name="indicator"
          label="Housing figure"
          value={indicator.id}
          onChange={(e) => setParams({ indicator: e.target.value, ...(view === 'table' && { view }) }, { replace: true })}
        >
          {CATEGORIES.map((c) => (
            <optgroup key={c} label={c}>
              {indicators.filter((i) => i.category === c).map((i) => <option key={i.id} value={i.id}>{i.name}</option>)}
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
      </div>
      {trend && available.length > 1 && (
        <CheckboxGroup legend="Compare areas" className="h-inline-checks">
          {available.map((a) => (
            <Checkbox
              key={a.id}
              id={`area-${a.id}`}
              label={a.name}
              checked={areas.includes(a.id)}
              // At least one area stays chosen.
              disabled={areas.length === 1 && areas[0] === a.id}
              onChange={(e) => set('area', available.map((x) => x.id).filter((x) => (x === a.id ? e.target.checked : areas.includes(x))))}
            />
          ))}
        </CheckboxGroup>
      )}

      <section aria-labelledby="chosen" className="h-explore">
        <h2 id="chosen">{indicator.name}</h2>
        <p>{indicator.definition}</p>

        <div className="h-explore__tools">
          {comparable && (
            <div className="h-toggle" role="group" aria-label="View">
              {(['chart', 'table'] as const).map((v) => (
                <button key={v} type="button" aria-pressed={view === v} onClick={() => set('view', [v])}>{v === 'chart' ? 'Chart' : 'Table'}</button>
              ))}
            </div>
          )}
          <Button variant="outline" size="sm" onClick={() => downloadCsv(`hmip-${indicator.id}`, observationCsv([{ indicator, rows }]))}>
            Download CSV
          </Button>
        </div>

        {!comparable ? (
          <p className="h-figure">{formatValue(rows[0]!.value, indicator.unit)}</p>
        ) : view === 'table' ? (
          <DataTable indicator={indicator} rows={rows} areas={areas} />
        ) : trend && from !== to ? (
          <LineChart rows={rows} unit={indicator.unit} label={indicator.name} height={320} />
        ) : (
          <Bars
            label={`${indicator.name} by area`}
            max={indicator.unit === 'percent' ? 100 : undefined}
            bars={rows.map((r) => ({ label: areaById(r.area).name, value: r.value, text: formatValue(r.value, indicator.unit), strong: r.area === 'NG' }))}
          />
        )}
        <SourceLine indicator={indicator} period={from === to ? rows[0]!.period : `${from} to ${to}`} />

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
            <div><dt>Publisher</dt><dd>{indicator.source.organisation}</dd></div>
            <div><dt>Publication</dt><dd><a href={indicator.source.url} target="_blank" rel="noreferrer">{indicator.source.title}</a></dd></div>
            <div><dt>Reference</dt><dd>{indicator.reference}</dd></div>
            <div><dt>Published or updated</dt><dd>{indicator.source.published}</dd></div>
            <div><dt>Copied to HMIP</dt><dd>{indicator.source.retrieved}</dd></div>
            <div><dt>Licence</dt><dd>{indicator.source.licence}</dd></div>
          </dl>
        </details>
        <p>
          <Link className="nds-link" to={`/market/data-bank/${datasetOf(indicator.id)!.id}`}>Open the dataset</Link>
        </p>
      </section>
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
