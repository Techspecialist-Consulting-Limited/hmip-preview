import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router';
import { coverage, findingsFor, placeRows, pluralOf, shownRows, totalOf, viewCsv } from '../../domain/explore';
import { fullCsv, formatMeasure, groupsOf, placesOf, rankedPlaces, resolve, trend, type Measure, type TableDataset } from '../../domain/tables';
import { downloadCsv } from '../../ui/data';
import { SeriesChart } from '../../ui/charts';
import { AboutData } from '../../ui/dataset/AboutData';
import { BarChart } from '../../ui/dataset/BarChart';
import { ChartPanel } from '../../ui/dataset/ChartPanel';
import { CoverageBar } from '../../ui/dataset/CoverageBar';
import { DatasetHero } from '../../ui/dataset/DatasetHero';
import { DatasetTabs, type TabDef } from '../../ui/dataset/DatasetTabs';
import { DownloadMenu } from '../../ui/dataset/DownloadMenu';
import { RecordTable } from '../../ui/dataset/RecordTable';
import { Segmented } from '../../ui/dataset/Segmented';
import { PlaceFilter } from '../../ui/dataset/StateFilter';
import { CountUp } from '../../ui/motion';
import { Select } from '../../ui/Select';

const TABS: TabDef[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'explore', label: 'Explore data' },
  { id: 'table', label: 'Data table' },
  { id: 'about', label: 'About this data' },
];
type Tab = 'overview' | 'explore' | 'table' | 'about';

export interface Related { id: string; title: string; summary: string; to: string; kind: string }

export function RecordDataset({ dataset: d, related }: { dataset: TableDataset; related: Related[] }) {
  const [params, setParams] = useSearchParams();
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'overview') as Tab;
  const sel = resolve(d, { group: params.get('group') ?? '', period: params.get('period') ?? '' });
  const places = placesOf(d);
  const groups = groupsOf(d);
  const chosen = params.getAll('place').filter((p) => places.includes(p));

  // Two measures can sit side by side only when they count the same thing.
  const [a, b] = d.measures;
  const canCompare = d.measures.length === 2 && a!.format === b!.format && a!.noun === b!.noun;
  const wanted = params.get('measure') ?? '';
  const measure = wanted === 'both' && canCompare ? 'both' : d.measures.find((m) => m.key === wanted)?.key ?? d.measures[0]!.key;
  const keys = measure === 'both' ? d.measures.map((m) => m.key) : [measure];
  const active = d.measures.filter((m) => keys.includes(m.key));
  const sortParam = params.get('sort') ?? '';
  const sort = sortParam === 'name' || keys.includes(sortParam) ? sortParam : keys[0]!;
  const top = params.get('top') === 'all' ? 'all' : ([5, 8, 10].find((n) => String(n) === params.get('top')) ?? 8);
  const mode = d.periods.length > 1 && params.get('mode') === 'trend' ? 'trend' : 'places';

  const all = useMemo(() => placeRows(d, sel), [d, sel.period, sel.group]); // eslint-disable-line react-hooks/exhaustive-deps
  const shown = shownRows(all, { keys, sort, places: chosen, limit: top });
  const series = active.map((m) => ({ key: m.key, measure: m }));
  const largest = Math.max(0, ...active.map((m) => Math.max(0, ...all.map((r) => (r.cells[m.key]?.status === 'reported' ? r.cells[m.key]!.value! : 0)))));
  const noun = pluralOf(d.placeLabel);
  const chartName = active.length > 1 ? `${active[0]!.label} and ${active[1]!.label.charAt(0).toLowerCase()}${active[1]!.label.slice(1)}` : active[0]!.label;
  const rankedBy = (active.find((m) => m.key === sort) ?? active[0]!).label.toLowerCase();

  function set(next: Record<string, string | string[] | null>) {
    const p = new URLSearchParams(params);
    for (const [k, v] of Object.entries(next)) {
      p.delete(k);
      (Array.isArray(v) ? v : v ? [v] : []).forEach((x) => p.append(k, x));
    }
    setParams(p, { replace: true });
  }
  const hrefFor = (id: string) => {
    const p = new URLSearchParams(params);
    if (id === 'overview') p.delete('tab');
    else p.set('tab', id);
    return `?${p.toString()}`;
  };
  const detailsHref = (key: string) => hrefFor('table') + `&measure=${key}`;

  const meta = (
    <>
      {sel.period}
      {groups.length > 0 && `, ${sel.group}`}.{' '}
      {shown.basis === 'chosen'
        ? `Showing the ${shown.rows.length} ${noun} you chose. Any without a figure are marked.`
        : top === 'all'
          ? `Showing all ${shown.withFigure} ${noun} that reported a number.`
          : `Showing the ${shown.rows.length} ${noun} with the highest reported ${rankedBy}. ${shown.withFigure} ${noun} reported a number.`}
    </>
  );
  const source = <>Source: {d.source.organisation}, {sel.period}.</>;
  const unit = active.length === 1 ? active[0]!.label : `Number of ${active[0]!.noun}`;

  const measureControl = d.measures.length < 2 ? null : (
    <Segmented
      label="What to compare"
      value={measure}
      options={[...d.measures.map((m) => ({ value: m.key, label: m.label })), ...(canCompare ? [{ value: 'both', label: 'Compare both' }] : [])]}
      onChange={(v) => set({ measure: v, sort: null })}
    />
  );

  const chart = () => (
    <BarChart rows={shown.rows} series={series} placeLabel={d.placeLabel} period={sel.period} scaleMax={largest} unit={unit} />
  );

  const side = (
    <aside className="h-side" aria-label="Key findings and reporting coverage">
      <section className="h-panel">
        <h2>Key findings</h2>
        {active.map((m) => {
          const lines = findingsFor(all, m);
          return (
            <div key={m.key} className="h-side__block">
              {active.length > 1 && <h3>{m.label}</h3>}
              {lines.length ? <ul>{lines.map((t) => <li key={t}>{t}</li>)}</ul> : <p>No {d.placeLabel.toLowerCase()} reported a number.</p>}
              <p className="h-side__totals">
                {m.format === 'count' ? (
                  <>
                    Reported total: <strong>{totalOf(all, m.key).toLocaleString('en-NG')}</strong> {m.noun}, from {coverage(all, m.key).reported} {noun}.
                    {(shown.basis === 'chosen' || top !== 'all') && shown.rows.length > 0 && (
                      <> In the chart: <strong>{totalOf(shown.rows, m.key).toLocaleString('en-NG')}</strong> from {shown.rows.filter((r) => r.cells[m.key]?.status === 'reported').length}.</>
                    )}
                  </>
                ) : null}
              </p>
            </div>
          );
        })}
      </section>
      {active.some((m) => coverage(all, m.key).reported < all.length) && (
      <section className="h-panel">
        <h2>Reporting coverage</h2>
        {active.map((m) => <CoverageBar key={m.key} coverage={coverage(all, m.key)} measure={m.label} placeLabel={d.placeLabel} details={detailsHref(m.key)} />)}
      </section>
      )}
    </aside>
  );

  const downloads = [
    { label: 'Download current view (CSV)', note: 'The chart’s places and figures, with the status of each', onSelect: () => downloadCsv(`hmip-${d.id}-view`, viewCsv(d, sel, shown.rows, keys)) },
    { label: 'Download full dataset (CSV)', note: 'Every record, with the status of each figure', onSelect: () => downloadCsv(`hmip-${d.id}`, fullCsv(d)) },
    ...d.files.map((f) => ({ label: `Download ${f.label.toLowerCase()} (${f.format})`, note: 'The file as the publisher released it', href: f.href })),
  ];

  const summary = (m: Measure) => {
    const c = coverage(all, m.key);
    const ranked = rankedPlaces(all, m.key);
    return m.format === 'count' ? (
      <>
        <p className="h-dsum__figure"><CountUp text={totalOf(all, m.key).toLocaleString('en-NG')} /></p>
        <p className="h-dsum__cover">{c.reported} of {c.places} {noun} reported a number. {c.none} reported none. {c.notAvailable} provided no figure.</p>
      </>
    ) : (
      <>
        <p className="h-dsum__figure">{ranked[0] ? <CountUp text={formatMeasure(ranked[0].value, m)} /> : '—'}</p>
        <p className="h-dsum__cover">{ranked[0] ? `Highest, in ${ranked[0].place}. Lowest: ${formatMeasure(ranked.at(-1)!.value, m)}, in ${ranked.at(-1)!.place}.` : 'No figure reported.'}</p>
      </>
    );
  };

  return (
    <>
      <DatasetHero
        title={d.title}
        description={d.summary}
        source={d.illustrative ? 'Illustrative figures, not official statistics' : d.source.organisation}
        note={d.periods.length > 1 ? `${d.periods[0]} to ${d.periods.at(-1)}` : d.periods[0]}
        action={<DownloadMenu items={downloads} />}
      />
      <div className="h-body nds-container h-ds">
        <DatasetTabs tabs={TABS} current={tab} hrefFor={hrefFor} />
        <div key={tab} className="h-ds__panel">
          {tab === 'overview' && (
            <>
              <ul className="h-dsums">
                {d.measures.map((m) => (
                  <li key={m.key} className="h-dsum">
                    <h2>{m.format === 'count' ? `Reported ${m.label.toLowerCase()}` : m.label}</h2>
                    {summary(m)}
                  </li>
                ))}
              </ul>
              <div className="h-ds__grid">
                <ChartPanel
                  title={`${chartName}, by ${d.placeLabel.toLowerCase()}`}
                  meta={meta}
                  scope={d.scope}
                  source={source}
                  controls={measureControl}
                  footer={
                    chosen.length ? (
                      <button type="button" className="h-linkbutton" onClick={() => set({ place: null })}>Clear the {chosen.length} chosen {noun} and show the highest</button>
                    ) : top === 'all' ? (
                      <button type="button" className="h-linkbutton" onClick={() => set({ top: '8' })}>Show only the top 8</button>
                    ) : shown.withFigure > shown.rows.length ? (
                      <button type="button" className="h-linkbutton" onClick={() => set({ top: 'all' })}>Show all {shown.withFigure} {noun} that reported a number</button>
                    ) : null
                  }
                >
                  {chart}
                </ChartPanel>
                {side}
              </div>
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

          {tab === 'explore' && (
            <>
              <div className="h-toolbar" role="group" aria-label="Choose what to explore">
                {measureControl && <div className="h-field"><span className="h-field__label">What to compare</span>{measureControl}</div>}
                {d.periods.length > 1 && (
                  <div className="h-field"><span className="h-field__label">Show</span><Segmented label="Show" value={mode} options={[{ value: 'places', label: `Compare ${noun}` }, { value: 'trend', label: 'Change over time' }]} onChange={(v) => set({ mode: v === 'trend' ? 'trend' : null })} /></div>
                )}
                <PlaceFilter label={`${noun.charAt(0).toUpperCase()}${noun.slice(1)}`} options={places} selected={chosen} empty={`All ${noun}`} onChange={(next) => set({ place: next })} />
                {mode === 'places' && (
                  <>
                    <Select id="top" name="top" label="How many to show" value={String(top)} onChange={(e) => set({ top: e.target.value })}>
                      <option value="5">Top 5</option>
                      <option value="8">Top 8</option>
                      <option value="10">Top 10</option>
                      <option value="all">All reporting {noun}</option>
                    </Select>
                    <Select id="sort" name="sort" label="Sort by" value={sort} onChange={(e) => set({ sort: e.target.value })}>
                      {active.map((m) => <option key={m.key} value={m.key}>Highest {m.label.toLowerCase()}</option>)}
                      <option value="name">{d.placeLabel} name, A to Z</option>
                    </Select>
                  </>
                )}
                {groups.length > 0 && (
                  <Select id="group" name="group" label={d.groupLabel ?? 'Type'} value={sel.group ?? ''} onChange={(e) => set({ group: e.target.value })}>
                    {groups.map((g) => <option key={g}>{g}</option>)}
                  </Select>
                )}
                {d.periods.length > 1 && mode === 'places' && (
                  <Select id="period" name="period" label="Year" value={sel.period} onChange={(e) => set({ period: e.target.value })}>
                    {[...d.periods].reverse().map((p) => <option key={p}>{p}</option>)}
                  </Select>
                )}
                {chosen.length > 0 && <button type="button" className="h-linkbutton" onClick={() => set({ place: null })}>Clear selection</button>}
              </div>
              <div className="h-ds__grid">
                {mode === 'places' ? (
                  <ChartPanel title={`${chartName}, by ${d.placeLabel.toLowerCase()}`} meta={meta} scope={d.scope} source={source}>
                    {chart}
                  </ChartPanel>
                ) : (
                  <TrendPanel d={d} measure={active[0]!} sel={sel} chosen={chosen} source={source} />
                )}
                {side}
              </div>
              <p className="h-ds__alt"><Link className="nds-link" to={hrefFor('table')}>View the same figures as a table</Link></p>
            </>
          )}

          {tab === 'table' && <RecordTable dataset={d} rows={all} keys={d.measures.map((m) => m.key)} period={sel.period} group={sel.group} sort={sort} onSort={(k) => set({ sort: k })} />}
          {tab === 'about' && <AboutData dataset={d} />}
        </div>
      </div>
    </>
  );
}

function TrendPanel({ d, measure, sel, chosen, source }: { d: TableDataset; measure: Measure; sel: ReturnType<typeof resolve>; chosen: string[]; source: React.ReactNode }) {
  const compact = (v: number) => (v >= 1_000_000 ? `₦${+(v / 1_000_000).toFixed(1)}m` : v >= 1000 ? `₦${+(v / 1000).toFixed(0)}k` : `₦${v}`);
  const named = chosen.length ? chosen : rankedPlaces(placeRows(d, sel), measure.key).slice(0, 4).map((r) => r.place);
  const lines = trend(d, { ...sel, measure: measure.key, places: named });
  return (
    <ChartPanel title={`${measure.label} over time`} meta={`${d.periods[0]} to ${d.periods.at(-1)}. ${chosen.length ? 'The places you chose.' : 'The four places with the highest figures. Choose places to compare others.'}`} source={source}>
      {() => (
        <SeriesChart
          series={lines.map((l) => ({ name: l.place, points: l.points }))}
          periods={d.periods}
          format={(v) => formatMeasure(v, measure)}
          axis={(v) => (measure.format === 'naira' ? compact(v) : formatMeasure(v, measure))}
          label={`${measure.label} over time`}
        />
      )}
    </ChartPanel>
  );
}

