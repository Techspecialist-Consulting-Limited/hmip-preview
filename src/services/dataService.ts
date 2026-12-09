/**
 * The one way pages read the data bank. Actual datasets come from data/market.
 * Illustrative datasets load only in builds that carry sample data, and never reach `npm run build`.
 */
import { datasets, type Dataset } from '../data/market/datasets';
import { ahcn } from '../data/market/ahcn';
import { indicatorById } from '../data/market/indicators';
import { areasOf, type Indicator } from '../domain/indicators';
import type { TableDataset } from '../domain/tables';

export interface CatalogueEntry {
  id: string;
  kind: 'indicators' | 'table' | 'external';
  title: string;
  originalTitle?: string;
  category: string;
  summary: string;
  organisation: string;
  /** Reporting period, such as "2024" or "2000 to 2025". */
  period: string;
  /** First year of the period, for filtering and sorting. */
  firstYear: number;
  lastYear: number;
  coverage: string;
  formats: string[];
  illustrative: boolean;
  /** When the publisher released it, for sorting. */
  published: string;
}

const includesIllustrative = import.meta.env.DEV || import.meta.env.MODE === 'sample';

let tables: Promise<TableDataset[]> | undefined;
function loadTables(): Promise<TableDataset[]> {
  tables ??= (async () => {
    if (!includesIllustrative) return [ahcn];
    const { illustrative } = await import('../data/dev/illustrative');
    return [ahcn, ...illustrative];
  })();
  return tables;
}

const members = (d: Dataset): Indicator[] => d.indicatorIds.map((id) => indicatorById(id)!);

function indicatorEntry(d: Dataset): CatalogueEntry {
  const rows = members(d).flatMap((i) => i.observations);
  const years = rows.map((o) => o.year).sort((a, b) => a - b);
  const [first, last] = years.length ? [years[0]!, years[years.length - 1]!] : [2024, 2024];
  const label = rows.length ? [...rows].sort((a, b) => a.year - b.year) : [];
  const period = !label.length ? '2023/24' : label[0]!.period === label[label.length - 1]!.period ? label[0]!.period : `${label[0]!.period} to ${label[label.length - 1]!.period}`;
  const levels = [...new Set(members(d).flatMap((i) => areasOf(i).map((a) => a.level)))];
  return {
    id: d.id,
    kind: d.access ? 'external' : 'indicators',
    title: d.title,
    category: d.category,
    summary: d.summary,
    organisation: d.source.organisation,
    period,
    firstYear: first,
    lastYear: last,
    coverage: levels.length ? levels.join(', ').toLowerCase().replace(/^./, (c) => c.toUpperCase()) : 'Households across Nigeria',
    formats: d.access ? [] : ['CSV'],
    illustrative: false,
    published: d.source.published,
  };
}

function tableEntry(d: TableDataset): CatalogueEntry {
  const years = d.periods.map((p) => Number(p.slice(0, 4))).sort((a, b) => a - b);
  return {
    id: d.id,
    kind: 'table',
    title: d.title,
    originalTitle: d.originalTitle,
    category: d.category,
    summary: d.summary,
    organisation: d.source.organisation,
    period: d.periods.length > 1 ? `${d.periods[0]} to ${d.periods[d.periods.length - 1]}` : d.periods[0]!,
    firstYear: years[0]!,
    lastYear: years[years.length - 1]!,
    coverage: d.coverage,
    formats: ['CSV', ...d.files.map((f) => f.format)],
    illustrative: Boolean(d.illustrative),
    published: d.source.published,
  };
}

export const dataService = {
  includesIllustrative,
  async tables(): Promise<TableDataset[]> {
    return loadTables();
  },
  async table(id: string): Promise<TableDataset | undefined> {
    return (await loadTables()).find((t) => t.id === id);
  },
  async catalogue(): Promise<CatalogueEntry[]> {
    return [...(await loadTables()).map(tableEntry), ...datasets.map(indicatorEntry)];
  },
};
