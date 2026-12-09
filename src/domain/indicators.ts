/**
 * Published statistics. Figures worked out from HMIP listings are not
 * indicators and never use these types (see domain/prices.ts).
 */
export type Category = 'Housing need' | 'Home ownership' | 'Living conditions' | 'Population' | 'Housing finance';
export type SourceKind = 'Government estimate' | 'Household survey' | 'International estimate';
export type Unit = 'percent' | 'percent a year' | 'people' | 'homes';
export type AreaLevel = 'National' | 'Urban and rural' | 'Zone';

export interface Area {
  id: string;
  name: string;
  level: AreaLevel;
}

export const AREAS: Area[] = [
  { id: 'NG', name: 'Nigeria', level: 'National' },
  { id: 'urban', name: 'Towns and cities', level: 'Urban and rural' },
  { id: 'rural', name: 'Rural areas', level: 'Urban and rural' },
  { id: 'NG-Z-NC', name: 'North Central', level: 'Zone' },
  { id: 'NG-Z-NE', name: 'North East', level: 'Zone' },
  { id: 'NG-Z-NW', name: 'North West', level: 'Zone' },
  { id: 'NG-Z-SE', name: 'South East', level: 'Zone' },
  { id: 'NG-Z-SS', name: 'South South', level: 'Zone' },
  { id: 'NG-Z-SW', name: 'South West', level: 'Zone' },
];
export const areaById = (id: string) => AREAS.find((a) => a.id === id)!;

export interface Source {
  id: string;
  organisation: string;
  title: string;
  url: string;
  kind: SourceKind;
  licence: string;
  /** When the publisher released or last updated it. */
  published: string;
  retrieved: string;
}

export interface Observation {
  area: string;
  /** As the source states it, such as "2024" or "2023/24". */
  period: string;
  /** Year used for ordering and for the year filter. */
  year: number;
  value: number;
}

export interface Indicator {
  id: string;
  name: string;
  category: Category;
  unit: Unit;
  /** What is counted, in plain words. */
  definition: string;
  /** How it was produced and what it cannot tell you. */
  notes: string;
  source: Source;
  /** The publisher's own reference for the series or table. */
  reference: string;
  observations: Observation[];
}

export function formatValue(value: number, unit: Unit): string {
  if (unit === 'percent' || unit === 'percent a year') return `${value.toFixed(1)}%`;
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(1)} million`;
  return Math.round(value).toLocaleString('en-NG');
}

/** Areas that have data for this indicator, in the standard order. */
export const areasOf = (i: Indicator) => AREAS.filter((a) => i.observations.some((o) => o.area === a.id));

export const yearsOf = (i: Indicator) => [...new Set(i.observations.map((o) => o.year))].sort((a, b) => a - b);

export function latest(i: Indicator, area = 'NG'): Observation {
  const own = i.observations.filter((o) => o.area === area);
  return own.reduce((best, o) => (o.year > best.year ? o : best), own[0]!);
}

export interface Selection {
  areas: string[];
  from: number;
  to: number;
}

/**
 * The observations a visitor asked for. Anything unknown in the address falls
 * back to what the indicator actually has.
 */
export function select(i: Indicator, wanted: { areas?: string[]; from?: number; to?: number }): Selection & { rows: Observation[] } {
  const available = areasOf(i).map((a) => a.id);
  const years = yearsOf(i);
  const asked = (wanted.areas ?? []).filter((a) => available.includes(a));
  // A trend starts with the national line; a single survey shows every area it covers.
  const areas = asked.length ? asked : years.length > 1 ? [available[0]!] : available;
  const within = (y: number | undefined, fallback: number) => (y && years.includes(y) ? y : fallback);
  let from = within(wanted.from, years[0]!);
  let to = within(wanted.to, years[years.length - 1]!);
  if (from > to) [from, to] = [to, from];
  const rows = i.observations.filter((o) => areas.includes(o.area) && o.year >= from && o.year <= to);
  return { areas, from, to, rows };
}

const cell = (v: string | number) => {
  const text = String(v);
  // A leading =, +, - or @ would run as a formula in a spreadsheet.
  const safe = typeof v === 'string' && /^[=+\-@]/.test(text) ? `'${text}` : text;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
};

export const toCsv = (rows: (string | number)[][]) => rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';

/** One row per observation, carrying its own meaning and source. */
export function observationCsv(series: { indicator: Indicator; rows: Observation[] }[]): string {
  const head = ['indicator_id', 'indicator', 'definition', 'area', 'area_level', 'period', 'value', 'unit', 'source', 'source_type', 'source_reference', 'source_url', 'retrieved'];
  return toCsv([
    head,
    ...series.flatMap(({ indicator: i, rows }) =>
      [...rows]
        .sort((a, b) => a.year - b.year)
        .map((o) => [i.id, i.name, i.definition, areaById(o.area).name, areaById(o.area).level, o.period, o.value, i.unit, i.source.organisation, i.source.kind, i.reference, i.source.url, i.source.retrieved]),
    ),
  ]);
}
