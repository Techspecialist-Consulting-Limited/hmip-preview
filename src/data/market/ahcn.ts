/**
 * "Activities of State Housing Corporations", from the AHCN World Habitat Day press conference workbook, 2024.
 * Built from src/data/market/ahcn.json, which scripts/import-ahcn.mjs writes from the original workbook.
 * Transformation rules are in docs/DATA.md.
 */
import type { CellStatus, TableCell, TableDataset } from '../../domain/tables';
import raw from './ahcn.json';

interface RawCell { status: string; value?: number; original: string }

const toCell = (c: RawCell): TableCell => ({
  // The workbook holds nothing else; a figure that was not a plain number stays "not available" rather than guessed.
  status: (['reported', 'none', 'not-available'].includes(c.status) ? c.status : 'not-available') as CellStatus,
  ...(c.status === 'reported' ? { value: c.value } : {}),
  original: c.original,
});

export const ahcn: TableDataset = {
  id: 'housing-construction-by-state-2024',
  title: 'Housing construction by state, 2024',
  originalTitle: 'AHCN 2024 World Habitat Day World Press Conference Data: Activities of State Housing Corporations',
  category: 'Housing construction',
  summary: 'Homes completed and under construction in 2024, as reported by state housing corporations.',
  description:
    'Each state housing corporation reported how many homes it completed in 2024 and how many it had under construction. ' +
    'The figures cover the work of the corporations, not all housing construction in a state.',
  placeLabel: 'State',
  measures: [
    { key: 'completed', label: 'Homes completed', format: 'count', noun: 'homes' },
    { key: 'underConstruction', label: 'Homes under construction', format: 'count', noun: 'homes' },
  ],
  periods: ['2024'],
  coverage: '36 states. The Federal Capital Territory is not included.',
  coverageKind: 'State',
  source: {
    organisation: 'Association of Housing Corporations of Nigeria (AHCN)',
    title: 'World Habitat Day World Press Conference data, 2024',
    kind: 'Association conference data',
    licence: 'No reuse licence is stated in the workbook. Cite the Association of Housing Corporations of Nigeria.',
    published: '2024',
    publishedNote: 'The file name carries the date 5 November 2024. HMIP has not confirmed this as the publication date.',
  },
  files: [
    {
      label: 'Original workbook',
      href: '/files/ahcn-2024-state-housing-corporations.xlsx',
      format: 'Excel',
    },
  ],
  scope: 'These figures cover state housing corporations only, not all housing construction in Nigeria.',
  covers: [
    'The homes each state housing corporation reported completing in 2024, and the homes it reported as under construction.',
    'The 36 states. Each measure is reported separately, and not every state gave a figure for both.',
  ],
  outside: [{ place: 'Federal Capital Territory', text: 'The workbook gives no figure for the Federal Capital Territory, so it is outside this dataset.' }],
  methodology: [
    'The figures are as each state housing corporation reported them for 2024. HMIP has not checked them.',
    'A number is shown only where the workbook gives a number of homes.',
    '“None” in the workbook means the corporation reported none. It is shown as “None reported” and is not counted in totals or rankings.',
    '“Not available” means no figure was given. It is not the same as none.',
    'The workbook’s second sheet adds comments for each state. They are shown word for word and are not added to the totals.',
  ],
  limitations: [
    'The figures cover state housing corporations only. They leave out state ministries, federal agencies and private developers, so they do not show all housing construction in a state or in Nigeria.',
    'Some states report the work of more than one body, or partner and joint venture projects. These are described in the notes and may not be comparable between states.',
    'The workbook does not say whether homes under construction in 2024 were started that year.',
    'No figure is given for the Federal Capital Territory.',
  ],
  related: { datasets: ['household-housing', 'housing-deficit', 'new-homes-by-zone'], reports: ['housing-construction-2024'] },
  records: (raw.states as unknown as { state: string; completed: RawCell; underConstruction: RawCell; note?: string; detail?: Record<string, string> }[]).map((s) => ({
    place: s.state,
    period: '2024',
    values: { completed: toCell(s.completed), underConstruction: toCell(s.underConstruction) },
    note: s.note,
    detail: s.detail && Object.keys(s.detail).length ? s.detail : undefined,
  })),
};
