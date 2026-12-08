/** Small charts. Each is paired with a table or printed values, so nothing is told by colour or hover alone. */
import { useState } from 'react';
import { areaById, formatValue, type Observation, type Unit } from '../domain/indicators';
import { useElementWidth } from './hooks';

/** One colour for each area, whatever else is on the chart. Validated for colour-blind separation. */
export const SERIES_COLOUR: Record<string, string> = { NG: '#008751', urban: '#2a78d6', rural: '#c2571a' };

function ticks(max: number, unit: Unit): number[] {
  if (unit === 'percent' && max > 50) return [0, 25, 50, 75, 100];
  const step = 10 ** Math.floor(Math.log10(max));
  const size = [0.25, 0.5, 1, 2].map((m) => m * step).find((s) => max / s <= 4) ?? 2.5 * step;
  return Array.from({ length: Math.ceil(max / size) + 1 }, (_, i) => i * size);
}

const axisLabel = (v: number, unit: Unit) =>
  unit === 'percent' || unit === 'percent a year' ? `${+v.toFixed(1)}%` : v >= 1_000_000 ? `${+(v / 1_000_000).toFixed(1)}m` : String(v);

/** Change over time, from the observed years only. */
export function LineChart({ rows, unit, label, height = 280 }: { rows: Observation[]; unit: Unit; label: string; height?: number }) {
  const [ref, width] = useElementWidth(640);
  const [year, setYear] = useState<number>();
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b);
  const areas = [...new Set(rows.map((r) => r.area))];
  const [first, last] = [years[0]!, years[years.length - 1]!];
  const marks = ticks(Math.max(...rows.map((r) => r.value)), unit);
  const top = marks[marks.length - 1]!;
  const pad = { left: 44, right: areas.length > 1 ? 64 : 52, top: 12, bottom: 28 };
  const x = (y: number) => pad.left + ((y - first) / Math.max(1, last - first)) * (width - pad.left - pad.right);
  const y = (v: number) => height - pad.bottom - (v / top) * (height - pad.top - pad.bottom);
  // A series with missing years shows each observation as a point.
  const gaps = (own: Observation[]) => own.length - 1 < own[own.length - 1]!.year - own[0]!.year;
  const nearest = (clientX: number, box: DOMRect) =>
    years.reduce((best, v) => (Math.abs(x(v) - (clientX - box.left)) < Math.abs(x(best) - (clientX - box.left)) ? v : best), first);

  // Labels at the line ends, nudged apart so they never overlap.
  const ends = areas
    .map((area) => {
      const own = rows.filter((r) => r.area === area).sort((a, b) => a.year - b.year);
      return { area, own, last: own[own.length - 1]!, at: y(own[own.length - 1]!.value) };
    })
    .sort((a, b) => a.at - b.at);
  ends.forEach((end, i) => {
    if (i && end.at - ends[i - 1]!.at < 14) end.at = ends[i - 1]!.at + 14;
  });
  const hovered = year === undefined ? [] : rows.filter((r) => r.year === year);

  return (
    <figure className="h-chart" ref={ref}>
      {areas.length > 1 && (
        <ul className="h-legend">
          {areas.map((a) => (
            <li key={a}><span style={{ background: SERIES_COLOUR[a] }} />{areaById(a).name}</li>
          ))}
        </ul>
      )}
      <svg
        width={width}
        height={height}
        role="img"
        aria-label={`${label}, ${first} to ${last}. The table view lists every value.`}
        onPointerMove={(e) => setYear(nearest(e.clientX, e.currentTarget.getBoundingClientRect()))}
        onPointerLeave={() => setYear(undefined)}
      >
        {marks.map((m) => (
          <g key={m}>
            <line className="h-chart__grid" x1={pad.left} x2={width - pad.right} y1={y(m)} y2={y(m)} />
            <text x={pad.left - 8} y={y(m)} dy="0.32em" textAnchor="end">{axisLabel(m, unit)}</text>
          </g>
        ))}
        {[first, ...(width > 420 && last - first > 3 ? [Math.round((first + last) / 2)] : []), last].map((v) => (
          <text key={v} x={x(v)} y={height - 8} textAnchor={v === first ? 'start' : v === last ? 'end' : 'middle'}>{v}</text>
        ))}
        {year !== undefined && <line className="h-chart__cursor" x1={x(year)} x2={x(year)} y1={pad.top} y2={height - pad.bottom} />}
        {ends.map(({ area, own, last: end, at }) => (
          <g key={area}>
            <path d={own.map((r, i) => `${i ? 'L' : 'M'}${x(r.year)},${y(r.value)}`).join('')} fill="none" stroke={SERIES_COLOUR[area]} strokeWidth="2" />
            {(gaps(own) ? own : [end]).map((r) => (
              <circle key={r.year} cx={x(r.year)} cy={y(r.value)} r="4" fill={SERIES_COLOUR[area]} />
            ))}
            <text className="h-chart__value" x={x(end.year) + 8} y={at} dy="0.32em">{formatValue(end.value, unit)}</text>
          </g>
        ))}
        {hovered.map((r) => (
          <circle key={r.area} cx={x(r.year)} cy={y(r.value)} r="5" fill={SERIES_COLOUR[r.area]} stroke="#fff" strokeWidth="2" />
        ))}
      </svg>
      <p className="h-chart__readout" aria-hidden="true">
        {hovered.length ? `${year}: ${hovered.map((r) => `${areaById(r.area).name} ${formatValue(r.value, unit)}`).join(', ')}` : ' '}
      </p>
    </figure>
  );
}

export interface Bar {
  label: string;
  value: number;
  text: string;
  /** Sets one bar apart, such as the national figure beside the zones. */
  strong?: boolean;
  note?: string;
}

/** Comparison across places. The values are printed, so the list reads without the bars. */
export function Bars({ bars, max, label }: { bars: Bar[]; max?: number; label: string }) {
  const top = max ?? Math.max(...bars.map((b) => b.value));
  return (
    <ul className="h-bars" aria-label={label}>
      {bars.map((b) => (
        <li key={b.label} className={b.strong ? 'h-bars__strong' : undefined}>
          <span className="h-bars__label">{b.label}{b.note && <small>{b.note}</small>}</span>
          <span className="h-bars__value">{b.text}</span>
          <span className="h-bars__track" aria-hidden="true"><span style={{ width: `${(b.value / top) * 100}%` }} /></span>
        </li>
      ))}
    </ul>
  );
}

/** Parts of a whole, named and printed beneath the bar. */
export function Proportion({ parts, label }: { parts: { label: string; value: number }[]; label: string }) {
  return (
    <div className="h-proportion">
      <div className="h-proportion__bar" aria-hidden="true">
        {parts.map((p, i) => <span key={p.label} className={`h-proportion__${i}`} style={{ flexGrow: p.value }} />)}
      </div>
      <ul aria-label={label}>
        {parts.map((p, i) => (
          <li key={p.label}><span className={`h-proportion__${i}`} aria-hidden="true" />{p.label} <strong>{p.value.toFixed(1)}%</strong></li>
        ))}
      </ul>
    </div>
  );
}
