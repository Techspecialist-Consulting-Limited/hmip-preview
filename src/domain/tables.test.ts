import { describe, expect, it } from 'vitest';
// The importer is a plain script; the test reads the original workbook with it.
// @ts-expect-error no type declarations for the script
import { importAhcn } from '../../scripts/import-ahcn.mjs';
import { ahcn } from '../data/market/ahcn';
import { findings, fullCsv, groupsOf, placesOf, ranked, resolve, rowsFor, summarise, tableCsv, trend, type TableDataset } from './tables';

const workbook = importAhcn() as { states: { state: string; completed: { status: string; value?: number }; underConstruction: { status: string; value?: number } }[] };
const count = (key: 'completed' | 'underConstruction', status: string) => workbook.states.filter((s) => s[key].status === status).length;
const sum = (key: 'completed' | 'underConstruction') => workbook.states.reduce((n, s) => n + (s[key].value ?? 0), 0);

describe('AHCN workbook import', () => {
  it('reads all 36 states', () => expect(workbook.states).toHaveLength(36));
  it('totals the reported units, independently of the data file', () => {
    expect(sum('completed')).toBe(2523);
    expect(sum('underConstruction')).toBe(4952);
  });
  it('keeps numbers, "None" and "Not available" apart', () => {
    expect([count('completed', 'reported'), count('completed', 'none'), count('completed', 'not-available')]).toEqual([15, 15, 6]);
    expect([count('underConstruction', 'reported'), count('underConstruction', 'none'), count('underConstruction', 'not-available')]).toEqual([15, 12, 9]);
  });
  it('turns nothing into zero and invents no FCT figure', () => {
    expect(workbook.states.some((s) => s.state.includes('Federal Capital') || s.state === 'FCT')).toBe(false);
    expect(workbook.states.filter((s) => s.completed.status !== 'reported').every((s) => s.completed.value === undefined)).toBe(true);
  });
  it('matches the dataset the pages read', () => {
    const rows = rowsFor(ahcn, resolve(ahcn, { measure: 'completed' }));
    expect(summarise(rows).total).toBe(2523);
    expect(summarise(rowsFor(ahcn, resolve(ahcn, { measure: 'underConstruction' }))).total).toBe(4952);
  });
  it('keeps source notes and does not add them to totals', () => {
    const lagos = ahcn.records.find((r) => r.place === 'Lagos')!;
    expect(lagos.values.completed!.value).toBe(661);
    expect(lagos.detail?.underConstruction).toMatch(/2,256 units/);
    expect(ahcn.records.find((r) => r.place === 'Kano')!.detail?.underConstruction).toMatch(/abandoned/);
  });
});

describe('selecting and ranking', () => {
  it('ranks only reported figures, largest first', () => {
    const top = ranked(rowsFor(ahcn, resolve(ahcn, { measure: 'completed' })));
    expect(top).toHaveLength(15);
    expect(top.slice(0, 3).map((r) => r.place)).toEqual(['Lagos', 'Jigawa', 'Kebbi']);
  });
  it('filters to chosen states', () => {
    const rows = rowsFor(ahcn, resolve(ahcn, { measure: 'completed', places: ['Lagos', 'Abia', 'Nowhere'] }));
    expect(rows.map((r) => r.place)).toEqual(['Abia', 'Lagos']);
    const s = summarise(rows);
    expect([s.total, s.reported, s.none]).toEqual([661, 1, 1]);
  });
  it('falls back to valid choices', () => {
    expect(resolve(ahcn, { measure: 'bogus', period: '1999' })).toMatchObject({ measure: 'completed', period: '2024', places: [] });
  });
  it('states the missing figures in the findings', () => {
    const rows = rowsFor(ahcn, resolve(ahcn, { measure: 'completed' }));
    const text = findings(ahcn, resolve(ahcn, { measure: 'completed' }), rows).join(' ');
    expect(text).toMatch(/15 of 36 states reported a figure, totalling 2,523 homes/);
    expect(text).toMatch(/15 reported none/);
    expect(text).toMatch(/6 gave no figure/);
  });
});

describe('downloads', () => {
  it('writes the rows on screen, with the status of each figure', () => {
    const s = resolve(ahcn, { measure: 'completed', places: ['Lagos', 'Abia', 'Adamawa'] });
    const csv = tableCsv(ahcn, s, rowsFor(ahcn, s)).trim().split('\r\n');
    expect(csv[0]).toBe('State,Period,Homes completed,Figure status,Source wording,Source note');
    expect(csv).toHaveLength(4);
    expect(csv.find((l) => l.startsWith('Abia'))).toMatch(/^Abia,2024,,none,None,/);
    expect(csv.find((l) => l.startsWith('Adamawa'))).toMatch(/^Adamawa,2024,,not-available,Not available,/);
    expect(csv.find((l) => l.startsWith('Lagos'))).toMatch(/^Lagos,2024,661,reported,661 units,/);
  });
  it('writes every record and measure in the full file', () => {
    expect(fullCsv(ahcn).trim().split('\r\n')).toHaveLength(1 + 36 * 2);
  });
});

describe('comparison over time', () => {
  const data: TableDataset = {
    ...ahcn,
    id: 't',
    periods: ['2022', '2023', '2024'],
    groupLabel: 'Type',
    records: ['A', 'B'].flatMap((place, i) =>
      ['2022', '2023', '2024'].flatMap((period, j) =>
        ['Flat', 'House'].map((group) => ({ place, period, group, values: { completed: { status: 'reported' as const, value: (i + 1) * 100 + j * 10 + (group === 'House' ? 5 : 0), original: '' }, underConstruction: { status: 'none' as const, original: 'None' } } })),
      ),
    ),
  };
  it('offers the groups and places in the data', () => {
    expect(groupsOf(data)).toEqual(['Flat', 'House']);
    expect(placesOf(data)).toEqual(['A', 'B']);
  });
  it('follows one group across periods for each chosen place', () => {
    const lines = trend(data, resolve(data, { measure: 'completed', group: 'House', places: ['B'] }));
    expect(lines).toEqual([{ place: 'B', points: [{ period: '2022', value: 205 }, { period: '2023', value: 215 }, { period: '2024', value: 225 }] }]);
  });
  it('keeps the chosen period and group in the ranking', () => {
    const rows = rowsFor(data, resolve(data, { measure: 'completed', group: 'Flat', period: '2023' }));
    expect(rows.map((r) => r.cell.value)).toEqual([110, 210]);
  });
});
