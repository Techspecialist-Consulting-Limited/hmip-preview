import { useRef, useState } from 'react';
import { statusText, type PlaceRow } from '../../domain/explore';
import { formatMeasure, type Measure } from '../../domain/tables';
import { useInView } from '../motion';

export interface BarSeries {
  key: string;
  measure: Measure;
}

/** Round the top of the scale to a value people read easily, with ticks that start at zero. */
export function niceScale(max: number, steps = 4): { ticks: number[]; top: number } {
  if (!(max > 0)) return { ticks: [0, 1], top: 1 };
  const raw = max / steps;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 2.5, 5, 10].map((m) => m * pow).find((s) => s >= raw) ?? 10 * pow);
  const count = Math.ceil(max / step);
  return { ticks: Array.from({ length: count + 1 }, (_, i) => +(i * step).toFixed(6)), top: count * step };
}

interface Props {
  rows: PlaceRow[];
  series: BarSeries[];
  /** What the places are, for the name of the chart. */
  placeLabel: string;
  period: string;
  /** Shared top of the scale, so views can be compared. Defaults to the largest value shown. */
  scaleMax?: number;
  unit: string;
  /** How a value is written, when the measure's own format is not enough (for example, millions). */
  format?: (value: number) => string;
}

const tick = (v: number, m: Measure) => (m.format === 'count' ? v.toLocaleString('en-NG') : formatMeasure(v, m));
const words = (cell: PlaceRow['cells'][string] | undefined, m: Measure, format?: (v: number) => string) =>
  format && cell?.status === 'reported' ? format(cell.value!) : statusText(cell, m);

/**
 * Horizontal bars on a scale that starts at zero, with grid lines, a value on each bar, and a note in place
 * of a bar where a place reported none or gave no figure. Hover or focus a row for its details.
 */
export function BarChart({ rows, series, placeLabel, period, scaleMax, unit, format }: Props) {
  const [ref, seen] = useInView<HTMLDivElement>();
  const [active, setActive] = useState<number | null>(null);
  const [roving, setRoving] = useState(0);
  const items = useRef<(HTMLDivElement | null)[]>([]);
  const largest = Math.max(0, ...rows.flatMap((r) => series.map((s) => (r.cells[s.key]?.status === 'reported' ? r.cells[s.key]!.value! : 0))));
  const { ticks, top } = niceScale(scaleMax ?? largest);
  const grouped = series.length > 1;

  function onKey(e: React.KeyboardEvent, i: number) {
    const to = e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowUp' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? rows.length - 1 : e.key === 'Escape' ? -2 : -1;
    if (to === -2) return setActive(null);
    if (to < 0 || to >= rows.length) return;
    e.preventDefault();
    setRoving(to);
    items.current[to]?.focus();
  }

  return (
    <div className={`h-bc${seen ? ' is-in' : ''}`} ref={ref} style={{ '--ticks': ticks.length - 1 } as React.CSSProperties}>
      {grouped && (
        <ul className="h-bc__legend" aria-label="Key">
          {series.map((s, i) => <li key={s.key}><span className={`h-bc__swatch h-bc__swatch--${i}`} aria-hidden="true" />{s.measure.label}</li>)}
        </ul>
      )}
      <div role="list" aria-label={`${series.map((s) => s.measure.label).join(' and ')} by ${placeLabel.toLowerCase()}, ${period}`}>
        {rows.map((r, i) => {
          const name = `${r.place}. ${series.map((s) => `${s.measure.label}: ${words(r.cells[s.key], s.measure, format)}`).join('. ')}.`;
          return (
            <div
              key={r.place}
              ref={(el) => { items.current[i] = el; }}
              role="listitem"
              tabIndex={i === roving ? 0 : -1}
              aria-label={name}
              className="h-bc__row"
              data-active={active === i}
              onPointerEnter={() => setActive(i)}
              onPointerLeave={() => setActive((a) => (a === i ? null : a))}
              onFocus={() => { setActive(i); setRoving(i); }}
              onBlur={() => setActive((a) => (a === i ? null : a))}
              onKeyDown={(e) => onKey(e, i)}
            >
              <span className="h-bc__name">{r.place}</span>
              <div className="h-bc__plot">
                {series.map((s, k) => {
                  const cell = r.cells[s.key];
                  return cell?.status === 'reported' ? (
                    <div key={s.key} className="h-bc__lane">
                      <span className={`h-bc__bar h-bc__bar--${k}`} style={{ width: `${(cell.value! / top) * 100}%` }} />
                      <span className="h-bc__value" style={{ left: `calc(${(cell.value! / top) * 100}% + 0.5rem)` }}>{format ? format(cell.value!) : formatMeasure(cell.value!, s.measure)}</span>
                    </div>
                  ) : (
                    <div key={s.key} className="h-bc__lane"><span className="h-bc__status">{grouped ? `${s.measure.label}: ` : ''}{words(cell, s.measure, format)}</span></div>
                  );
                })}
                {active === i && (
                  <div className="h-bc__tip" aria-hidden="true">
                    <strong>{r.place}</strong>
                    {series.map((s, k) => (
                      <span key={s.key}><i className={`h-bc__swatch h-bc__swatch--${k}`} />{s.measure.label}: <b>{words(r.cells[s.key], s.measure, format)}</b></span>
                    ))}
                    <small>{period}</small>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="h-bc__axis" aria-hidden="true">
        <span />
        <div>
          {ticks.map((t, i) => <span key={t} style={{ left: `${(i / (ticks.length - 1)) * 100}%` }}>{format ? format(t) : tick(t, series[0]!.measure)}</span>)}
        </div>
      </div>
      <p className="h-bc__unit">{unit}</p>
    </div>
  );
}
