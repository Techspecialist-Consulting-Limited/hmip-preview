import { Select } from './Select';
import { Button, Checkbox, CheckboxGroup } from '@nigerian-design-system/react';
import { useSearchParams } from 'react-router';
import { toCsv } from '../domain/indicators';
import {
  cellText, findings, formatMeasure, groupsOf, placesOf, ranked, resolve, rowsFor, summarise, tableCsv, trend,
  type Row, type TableDataset,
} from '../domain/tables';
import { Bars, SeriesChart } from './charts';
import { downloadCsv } from './data';

const plural = (label: string) => (label.endsWith('y') ? `${label.slice(0, -1)}ies` : `${label}s`);
const compactNaira = (v: number) => (v >= 1_000_000 ? `₦${+(v / 1_000_000).toFixed(1)}m` : v >= 1000 ? `₦${+(v / 1000).toFixed(0)}k` : `₦${v}`);

/** Order for the table: reported figures largest first, then "none", then "not available". */
const rank = (r: Row) => (r.cell.status === 'reported' ? 0 : r.cell.status === 'none' ? 1 : 2);
const ordered = (rows: Row[]) =>
  [...rows].sort((a, b) => rank(a) - rank(b) || (b.cell.value ?? 0) - (a.cell.value ?? 0) || a.place.localeCompare(b.place));

/**
 * Chart, table, findings, notes and downloads for any record-based dataset. The choice lives in the
 * address, so it can be shared. What is on screen is what the downloads contain.
 */
export function TableExplorer({ dataset: d }: { dataset: TableDataset }) {
  const [params, setParams] = useSearchParams();
  const s = resolve(d, { measure: params.get('measure') ?? '', group: params.get('group') ?? '', period: params.get('period') ?? '', places: params.getAll('place') });
  const measure = d.measures.find((m) => m.key === s.measure)!;
  const groups = groupsOf(d);
  const places = placesOf(d);
  const canTrend = d.periods.length > 1;
  const mode = canTrend && params.get('mode') === 'trend' ? 'trend' : 'places';
  const view = params.get('view') === 'table' ? 'table' : 'chart';

  const rows = ordered(rowsFor(d, s));
  const sum = summarise(rows);
  const top = ranked(rows);
  const chosenForTrend = s.places.length ? s.places : top.slice(0, 4).map((r) => r.place);
  const lines = trend(d, { ...s, places: chosenForTrend });
  const statements = findings(d, mode === 'trend' ? { ...s, places: chosenForTrend } : s, rows);

  function change(key: string, values: string[]) {
    const next = new URLSearchParams(params);
    next.delete(key);
    values.filter(Boolean).forEach((v) => next.append(key, v));
    setParams(next, { replace: true });
  }
  const togglePlace = (place: string, on: boolean) => change('place', on ? [...s.places, place] : s.places.filter((p) => p !== place));

  function download() {
    if (mode === 'places') return downloadCsv(`hmip-${d.id}`, tableCsv(d, s, rows));
    const head = [d.placeLabel, ...(d.groupLabel ? [d.groupLabel] : []), 'Period', measure.label];
    downloadCsv(`hmip-${d.id}-over-time`, toCsv([head, ...lines.flatMap((l) => l.points.map((p) => [l.place, ...(d.groupLabel ? [s.group ?? ''] : []), p.period, p.value]))]));
  }

  const none = rows.filter((r) => r.cell.status === 'none').map((r) => r.place);
  const missing = rows.filter((r) => r.cell.status === 'not-available').map((r) => r.place);
  const noted = rows.filter((r) => r.note || r.detail);
  const count = measure.format === 'count';

  return (
    <div className="h-explorer">
      <form className="h-controls" aria-label="Choose what to show" onSubmit={(e) => e.preventDefault()}>
        {d.measures.length > 1 && (
          <Select id="measure" name="measure" label="Figure" value={s.measure} onChange={(e) => change('measure', [e.target.value])}>
            {d.measures.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </Select>
        )}
        {groups.length > 0 && (
          <Select id="group" name="group" label={d.groupLabel ?? 'Type'} value={s.group} onChange={(e) => change('group', [e.target.value])}>
            {groups.map((g) => <option key={g}>{g}</option>)}
          </Select>
        )}
        {canTrend && mode === 'places' && (
          <Select id="period" name="period" label="Year" value={s.period} onChange={(e) => change('period', [e.target.value])}>
            {[...d.periods].reverse().map((p) => <option key={p}>{p}</option>)}
          </Select>
        )}
      </form>

      <details className="h-details h-places">
        <summary>{s.places.length ? `${s.places.length} ${s.places.length === 1 ? d.placeLabel.toLowerCase() : plural(d.placeLabel).toLowerCase()} selected` : `Choose ${plural(d.placeLabel).toLowerCase()} to compare`}</summary>
        <CheckboxGroup legend={plural(d.placeLabel)}>
          {places.map((p) => (
            <Checkbox key={p} id={`place-${p.replaceAll(/\W+/g, '-')}`} label={p} checked={s.places.includes(p)} onChange={(e) => togglePlace(p, e.target.checked)} />
          ))}
        </CheckboxGroup>
        {s.places.length > 0 && <Button variant="tertiary" size="sm" onClick={() => change('place', [])}>Show every {d.placeLabel.toLowerCase()}</Button>}
      </details>

      <div className="h-toggles">
        <div role="group" aria-label="Show as">
          <Button variant={view === 'chart' ? 'primary' : 'outline'} size="sm" aria-pressed={view === 'chart'} onClick={() => change('view', [])}>Chart</Button>
          <Button variant={view === 'table' ? 'primary' : 'outline'} size="sm" aria-pressed={view === 'table'} onClick={() => change('view', ['table'])}>Table</Button>
        </div>
        {canTrend && (
          <div role="group" aria-label="Compare">
            <Button variant={mode === 'places' ? 'primary' : 'outline'} size="sm" aria-pressed={mode === 'places'} onClick={() => change('mode', [])}>Compare {plural(d.placeLabel).toLowerCase()}</Button>
            <Button variant={mode === 'trend' ? 'primary' : 'outline'} size="sm" aria-pressed={mode === 'trend'} onClick={() => change('mode', ['trend'])}>Change over time</Button>
          </div>
        )}
      </div>

      {mode === 'places' && (
        <dl className="h-keyfigures" aria-label="Key figures">
          {count ? (
            <>
              <div><dt>Total reported</dt><dd>{sum.total.toLocaleString('en-NG')}</dd></div>
              <div><dt>{plural(d.placeLabel)} with a figure</dt><dd>{sum.reported} of {sum.places}</dd></div>
              {sum.none > 0 && <div><dt>Reported none</dt><dd>{sum.none}</dd></div>}
              {sum.notAvailable > 0 && <div><dt>No figure given</dt><dd>{sum.notAvailable}</dd></div>}
            </>
          ) : top.length ? (
            <>
              <div><dt>Highest</dt><dd>{formatMeasure(top[0]!.cell.value!, measure)}</dd></div>
              <div><dt>Lowest</dt><dd>{formatMeasure(top.at(-1)!.cell.value!, measure)}</dd></div>
              <div><dt>Average</dt><dd>{formatMeasure(sum.average, measure)}</dd></div>
            </>
          ) : null}
        </dl>
      )}

      <section aria-labelledby="shows">
        <h2 id="shows">What the data shows</h2>
        <ul>{statements.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section aria-labelledby="figures">
        <h2 id="figures">{measure.label}{mode === 'places' && canTrend ? `, ${s.period}` : ''}{groups.length ? `: ${s.group}` : ''}</h2>
        {view === 'chart' ? (
          mode === 'trend' ? (
            <SeriesChart
              series={lines.map((l) => ({ name: l.place, points: l.points }))}
              periods={d.periods}
              format={(v) => formatMeasure(v, measure)}
              axis={(v) => (measure.format === 'naira' ? compactNaira(v) : formatMeasure(v, measure))}
              label={`${measure.label} over time`}
            />
          ) : (
            <>
              <Bars
                label={`${measure.label} by ${d.placeLabel.toLowerCase()}`}
                bars={top.map((r) => ({ label: r.place, value: r.cell.value!, text: formatMeasure(r.cell.value!, measure) }))}
              />
              {(none.length > 0 || missing.length > 0) && (
                <p className="h-note">
                  {none.length > 0 && <>Reported none: {none.join(', ')}. </>}
                  {missing.length > 0 && <>No figure given: {missing.join(', ')}.</>}
                </p>
              )}
            </>
          )
        ) : mode === 'trend' ? (
          <div className="h-table-wrap" role="region" aria-label="Values by year" tabIndex={0}>
            <table className="h-table">
              <thead>
                <tr><th scope="col">{d.placeLabel}</th>{d.periods.map((p) => <th key={p} scope="col">{p}</th>)}</tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.place}>
                    <th scope="row">{l.place}</th>
                    {d.periods.map((p) => {
                      const v = l.points.find((x) => x.period === p)?.value;
                      return <td key={p} data-label={p}>{v === undefined ? 'Not available' : formatMeasure(v, measure)}</td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="h-table-wrap" role="region" aria-label="Complete data table" tabIndex={0}>
            <table className="h-table">
              <thead>
                <tr><th scope="col">{d.placeLabel}</th><th scope="col">{measure.label}</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.place}>
                    <th scope="row">{r.place}</th>
                    <td data-label={measure.label}>{cellText(r.cell, measure)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {mode === 'places' && noted.length > 0 && (
        <section aria-labelledby="notes">
          <h2 id="notes">Notes from the source</h2>
          <p className="h-note">The source’s own words. They are not added to the figures above.</p>
          <details className="h-details" open={s.places.length > 0}>
            <summary>{s.places.length ? 'Notes for the selection' : `Notes for ${noted.length} ${noted.length === 1 ? d.placeLabel.toLowerCase() : plural(d.placeLabel).toLowerCase()}`}</summary>
          <ul className="h-sourcenotes">
            {noted.map((r) => (
              <li key={r.place}>
                <details className="h-details">
                  <summary>{r.place}</summary>
                  {r.detail && <p><strong>{measure.label}.</strong> {r.detail}</p>}
                  {r.note && <p>{r.note}</p>}
                </details>
              </li>
            ))}
          </ul>
          </details>
        </section>
      )}

      <div className="h-actions-row h-explorer__downloads">
        <Button variant="outline" onClick={download}>Download this view (CSV)</Button>
        {d.files.map((f) => <Button key={f.href} variant="outline" href={f.href} download>Download {f.label.toLowerCase()} ({f.format})</Button>)}
      </div>
    </div>
  );
}
