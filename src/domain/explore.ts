/**
 * What the dataset workspace shows: several measures side by side, ranked or chosen, with the coverage
 * of each stated on its own. Nothing here turns a missing figure into a number.
 */
import { toCsv } from './indicators';
import { formatMeasure, type CellStatus, type Measure, type Selection, type TableCell, type TableDataset } from './tables';

export const STATUS_LABEL: Record<CellStatus, string> = {
  reported: 'Reported a number',
  none: 'Reported none',
  'not-available': 'No figure provided',
};

/** The cell as words: the number, or the source's own distinction between none and no figure. */
export const statusText = (cell: TableCell | undefined, m: Measure): string =>
  !cell ? '' : cell.status === 'reported' ? formatMeasure(cell.value!, m) : cell.status === 'none' ? 'None reported' : 'No figure provided';

export interface PlaceRow {
  place: string;
  cells: Record<string, TableCell>;
  note?: string;
  detail?: Record<string, string>;
}

/** One row per place for the chosen period and group, each holding every measure. */
export function placeRows(d: TableDataset, s: Pick<Selection, 'period' | 'group'>): PlaceRow[] {
  return d.records
    .filter((r) => r.period === s.period && (!s.group || r.group === s.group))
    .map((r) => ({ place: r.place, cells: r.values, note: r.note, detail: r.detail }));
}

export type SortKey = string;

const value = (r: PlaceRow, key: string) => (r.cells[key]?.status === 'reported' ? r.cells[key]!.value! : undefined);

/** Largest first by the chosen measure; places without a figure follow, in name order. `name` sorts A to Z. */
export function sortRows(rows: PlaceRow[], key: SortKey, keys: string[]): PlaceRow[] {
  const by = (a: PlaceRow, b: PlaceRow) => a.place.localeCompare(b.place);
  if (key === 'name') return [...rows].sort(by);
  const others = keys.filter((k) => k !== key);
  return [...rows].sort((a, b) => {
    for (const k of [key, ...others]) {
      const [x, y] = [value(a, k), value(b, k)];
      if (x !== undefined && y !== undefined && x !== y) return y - x;
      if ((x === undefined) !== (y === undefined)) return x === undefined ? 1 : -1;
    }
    return by(a, b);
  });
}

export interface Shown {
  rows: PlaceRow[];
  /** `chosen` when the user picked places; `ranking` when the chart shows the highest figures. */
  basis: 'chosen' | 'ranking';
  /** Places that had a figure for at least one measure shown. */
  withFigure: number;
}

/**
 * Chosen places are always shown, with their status. With none chosen, the highest figures are shown,
 * limited to `limit` places (or all places that reported a number).
 */
export function shownRows(all: PlaceRow[], opts: { keys: string[]; sort: SortKey; places: string[]; limit: number | 'all' }): Shown {
  const hasFigure = (r: PlaceRow) => opts.keys.some((k) => value(r, k) !== undefined);
  const withFigure = all.filter(hasFigure).length;
  if (opts.places.length) return { rows: sortRows(all.filter((r) => opts.places.includes(r.place)), opts.sort, opts.keys), basis: 'chosen', withFigure };
  const ranked = sortRows(all.filter(hasFigure), opts.sort, opts.keys);
  return { rows: opts.limit === 'all' ? ranked : ranked.slice(0, opts.limit), basis: 'ranking', withFigure };
}

export interface Coverage {
  places: number;
  reported: number;
  none: number;
  notAvailable: number;
}

export function coverage(rows: PlaceRow[], key: string): Coverage {
  const count = (status: CellStatus) => rows.filter((r) => r.cells[key]?.status === status).length;
  return { places: rows.length, reported: count('reported'), none: count('none'), notAvailable: count('not-available') };
}

/** The sum of reported figures. Only meaningful for counts. */
export const totalOf = (rows: PlaceRow[], key: string) => rows.reduce((n, r) => n + (value(r, key) ?? 0), 0);

/**
 * Plain findings that follow from the figures. The share is of the total the places reported, never of
 * all homes in the country.
 */
export function findingsFor(rows: PlaceRow[], m: Measure): string[] {
  const reported = sortRows(rows.filter((r) => value(r, m.key) !== undefined), m.key, [m.key]);
  if (!reported.length) return [];
  const what = m.label.charAt(0).toLowerCase() + m.label.slice(1);
  const lead = reported[0]!;
  if (m.format !== 'count') {
    const low = reported.at(-1)!;
    return [`${lead.place} is highest at ${formatMeasure(value(lead, m.key)!, m)}${reported.length > 1 ? `, and ${low.place} is lowest at ${formatMeasure(value(low, m.key)!, m)}` : ''}.`];
  }
  const total = totalOf(rows, m.key);
  const out = [`${lead.place} accounted for ${Math.round((value(lead, m.key)! / total) * 100)}% of reported ${what}.`];
  if (reported.length >= 4) {
    const three = reported.slice(0, 3);
    out.push(`${three.map((r) => r.place).join(', ')} together accounted for ${Math.round((three.reduce((n, r) => n + value(r, m.key)!, 0) / total) * 100)}%.`);
  }
  return out;
}

/** The rows on screen, with the status of every figure, for the download of the current view. */
export function viewCsv(d: TableDataset, s: Pick<Selection, 'period' | 'group'>, rows: PlaceRow[], keys: string[]): string {
  const ms = d.measures.filter((m) => keys.includes(m.key));
  const head = [d.placeLabel, ...(d.groupLabel ? [d.groupLabel] : []), 'Period', ...ms.flatMap((m) => [m.label, `${m.label}: status`]), 'Source note'];
  return toCsv([
    head,
    ...rows.map((r) => [
      r.place, ...(d.groupLabel ? [s.group ?? ''] : []), s.period,
      ...ms.flatMap((m) => [r.cells[m.key]?.status === 'reported' ? r.cells[m.key]!.value! : '', STATUS_LABEL[r.cells[m.key]?.status ?? 'not-available']]),
      r.note ?? '',
    ]),
  ]);
}

/** "State" becomes "states" and "City" becomes "cities", for sentences about places. */
export const pluralOf = (label: string): string => {
  const word = label.toLowerCase();
  return /[^aeiou]y$/.test(word) ? `${word.slice(0, -1)}ies` : `${word}s`;
};
