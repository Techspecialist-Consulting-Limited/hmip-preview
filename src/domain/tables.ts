/**
 * Datasets laid out as records: a place, a period, an optional group and one
 * or more measures. Every cell keeps what the source said, so a missing figure
 * is never turned into zero.
 */
import { formatNairaShort } from './format';
import { toCsv } from './indicators';

export type CellStatus = 'reported' | 'none' | 'not-available';

export interface TableCell {
  status: CellStatus;
  /** Present only when status is 'reported'. */
  value?: number;
  /** The source's own wording. */
  original: string;
}

export type MeasureFormat = 'count' | 'naira' | 'percent';

export interface Measure {
  key: string;
  label: string;
  format: MeasureFormat;
  /** What one unit is, for sentences: "homes", "loans". */
  noun: string;
}

export interface TableRecord {
  place: string;
  period: string;
  group?: string;
  values: Record<string, TableCell>;
  /** What the source says about this place, word for word. */
  note?: string;
  /** Detailed wording that adds to a summary figure, by measure key. */
  detail?: Record<string, string>;
}

export interface DatasetFile {
  label: string;
  href: string;
  format: string;
}

export interface TableDataset {
  id: string;
  /** The title the publisher gave it, when ours differs. */
  originalTitle?: string;
  title: string;
  category: string;
  summary: string;
  /** What the dataset measures, in two or three sentences. */
  description: string;
  placeLabel: string;
  groupLabel?: string;
  measures: Measure[];
  periods: string[];
  coverage: string;
  coverageKind: 'National' | 'State' | 'City' | 'Zone' | 'Lender type';
  source: {
    organisation: string;
    title: string;
    url?: string;
    kind: string;
    licence: string;
    published: string;
    publishedNote?: string;
  };
  illustrative?: boolean;
  files: DatasetFile[];
  /** One line of what the figures cover, kept beside the charts. */
  scope?: string;
  /** What the dataset covers, for the About view. */
  covers?: string[];
  /** Places the dataset leaves out, and what the source says about them. */
  outside?: { place: string; text: string }[];
  methodology: string[];
  limitations: string[];
  /** Ids of related datasets, and of research reports. */
  related: { datasets: string[]; reports: string[] };
  records: TableRecord[];
}

export const formatMeasure = (value: number, m: Pick<Measure, 'format'>): string =>
  m.format === 'naira' ? formatNairaShort(value) : m.format === 'percent' ? `${value.toFixed(1)}%` : Math.round(value).toLocaleString('en-NG');

export const cellText = (cell: TableCell | undefined, m: Measure): string =>
  !cell ? '' : cell.status === 'reported' ? formatMeasure(cell.value!, m) : cell.status === 'none' ? 'None reported' : 'Not available';

export const placesOf = (d: TableDataset) => [...new Set(d.records.map((r) => r.place))];
export const groupsOf = (d: TableDataset) => [...new Set(d.records.flatMap((r) => (r.group ? [r.group] : [])))];

export interface Selection {
  measure: string;
  group?: string;
  period: string;
  /** Empty means every place. */
  places: string[];
}

/** Anything unknown falls back to what the dataset has. */
export function resolve(d: TableDataset, wanted: Partial<Selection>): Selection {
  const groups = groupsOf(d);
  const places = placesOf(d);
  return {
    measure: d.measures.find((m) => m.key === wanted.measure)?.key ?? d.measures[0]!.key,
    group: groups.length ? (groups.includes(wanted.group ?? '') ? wanted.group : groups[0]) : undefined,
    period: d.periods.includes(wanted.period ?? '') ? wanted.period! : d.periods[d.periods.length - 1]!,
    places: (wanted.places ?? []).filter((p) => places.includes(p)),
  };
}

const inSelection = (r: TableRecord, s: Selection) => r.period === s.period && (!s.group || r.group === s.group) && (!s.places.length || s.places.includes(r.place));

export interface Row {
  place: string;
  cell: TableCell;
  note?: string;
  detail?: string;
}

/** One row per place for the chosen period, in the dataset's own order. */
export function rowsFor(d: TableDataset, s: Selection): Row[] {
  return d.records
    .filter((r) => inSelection(r, s))
    .map((r) => ({ place: r.place, cell: r.values[s.measure]!, note: r.note, detail: r.detail?.[s.measure] }));
}

/** Places with a reported figure, largest first. */
export const ranked = (rows: Row[]) =>
  rows.filter((r) => r.cell.status === 'reported').sort((a, b) => b.cell.value! - a.cell.value! || a.place.localeCompare(b.place));

export interface Summary {
  places: number;
  reported: number;
  none: number;
  notAvailable: number;
  /** Sum of reported figures. Meaningful only for counts. */
  total: number;
  average: number;
}

export function summarise(rows: Row[]): Summary {
  const reported = rows.filter((r) => r.cell.status === 'reported');
  const total = reported.reduce((n, r) => n + r.cell.value!, 0);
  return {
    places: rows.length,
    reported: reported.length,
    none: rows.filter((r) => r.cell.status === 'none').length,
    notAvailable: rows.filter((r) => r.cell.status === 'not-available').length,
    total,
    average: reported.length ? total / reported.length : 0,
  };
}

/** One value per period for each chosen place, for a line chart. */
export function trend(d: TableDataset, s: Selection) {
  const places = s.places.length ? s.places : placesOf(d).slice(0, 4);
  return places.map((place) => ({
    place,
    points: d.periods.flatMap((period) => {
      const cell = d.records.find((r) => r.place === place && r.period === period && (!s.group || r.group === s.group))?.values[s.measure];
      return cell?.status === 'reported' ? [{ period, value: cell.value! }] : [];
    }),
  }));
}

/** Plain statements that follow directly from the rows shown. */
export function findings(d: TableDataset, s: Selection, rows: Row[]): string[] {
  const m = d.measures.find((x) => x.key === s.measure)!;
  const sum = summarise(rows);
  const top = ranked(rows);
  const out: string[] = [];
  if (!top.length) return ['No figure was reported for the places selected.'];
  const lead = top[0]!;
  const where = `${sum.reported} of ${sum.places} ${sum.places === 1 ? d.placeLabel.toLowerCase() : `${d.placeLabel.toLowerCase()}s`}`;
  if (m.format === 'count') {
    out.push(`${where} reported a figure, totalling ${sum.total.toLocaleString('en-NG')} ${m.noun}.`);
    if (top.length > 1) {
      const share = Math.round((lead.cell.value! / sum.total) * 100);
      out.push(`${lead.place} reported the most, ${formatMeasure(lead.cell.value!, m)} ${m.noun}, which is ${share}% of the total.`);
    }
  } else {
    const low = top[top.length - 1]!;
    out.push(`${lead.place} is highest at ${formatMeasure(lead.cell.value!, m)}${top.length > 1 ? `, and ${low.place} is lowest at ${formatMeasure(low.cell.value!, m)}` : ''}.`);
  }
  if (sum.none) out.push(`${sum.none} reported none.`);
  if (sum.notAvailable) out.push(`${sum.notAvailable} gave no figure.`);
  if (d.periods.length > 1 && s.places.length) {
    const own = trend(d, s)[0]?.points ?? [];
    if (own.length > 1) {
      const [a, b] = [own[0]!, own[own.length - 1]!];
      const change = ((b.value - a.value) / a.value) * 100;
      out.push(`${trend(d, s)[0]!.place}: ${formatMeasure(a.value, m)} in ${a.period} and ${formatMeasure(b.value, m)} in ${b.period}, a change of ${change >= 0 ? '+' : ''}${change.toFixed(0)}%.`);
    }
  }
  return out;
}

/** The rows on screen as a file. Missing figures keep their meaning. */
export function tableCsv(d: TableDataset, s: Selection, rows: Row[]): string {
  const m = d.measures.find((x) => x.key === s.measure)!;
  const head = [d.placeLabel, ...(d.groupLabel ? [d.groupLabel] : []), 'Period', m.label, 'Figure status', 'Source wording', 'Source note'];
  return toCsv([
    head,
    ...rows.map((r) => [r.place, ...(d.groupLabel ? [s.group ?? ''] : []), s.period, r.cell.status === 'reported' ? r.cell.value! : '', r.cell.status, r.cell.original, r.note ?? '']),
  ]);
}

/** Every record, for a download of the whole dataset. */
export function fullCsv(d: TableDataset): string {
  const head = [d.placeLabel, ...(d.groupLabel ? [d.groupLabel] : []), 'Period', 'Measure', 'Value', 'Figure status', 'Source wording', 'Source note'];
  return toCsv([
    head,
    ...d.records.flatMap((r) =>
      d.measures.map((m) => [r.place, ...(d.groupLabel ? [r.group ?? ''] : []), r.period, m.label, r.values[m.key]!.status === 'reported' ? r.values[m.key]!.value! : '', r.values[m.key]!.status, r.values[m.key]!.original, r.note ?? '']),
    ),
  ]);
}

/** Places with a reported figure for one measure, largest first, from rows that hold every measure. */
export function rankedPlaces(rows: { place: string; cells: Record<string, TableCell> }[], key: string) {
  return rows
    .flatMap((r) => (r.cells[key]?.status === 'reported' ? [{ place: r.place, value: r.cells[key]!.value! }] : []))
    .sort((a, b) => b.value - a.value || a.place.localeCompare(b.place));
}
