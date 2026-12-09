import { describe, expect, it } from 'vitest';
import workbook from '../data/market/ahcn.json';
import { ahcn } from '../data/market/ahcn';
import { coverage, findingsFor, placeRows, shownRows, sortRows, totalOf, viewCsv } from './explore';

const rows = placeRows(ahcn, { period: '2024' });
const completed = ahcn.measures[0]!;

describe('dataset workspace', () => {
  it('derives the totals from the workbook, not from a copy', () => {
    const sum = (k: 'completed' | 'underConstruction') => workbook.states.reduce((n, s) => n + (s[k].status === 'reported' ? (s[k] as { value: number }).value : 0), 0);
    expect(totalOf(rows, 'completed')).toBe(sum('completed'));
    expect(totalOf(rows, 'underConstruction')).toBe(sum('underConstruction'));
    expect([totalOf(rows, 'completed'), totalOf(rows, 'underConstruction')]).toEqual([2523, 4952]);
  });

  it('states the coverage of each measure on its own', () => {
    expect(coverage(rows, 'completed')).toEqual({ places: 36, reported: 15, none: 15, notAvailable: 6 });
    expect(coverage(rows, 'underConstruction')).toEqual({ places: 36, reported: 15, none: 12, notAvailable: 9 });
  });

  it('ranks only places with a figure, and limits them', () => {
    const shown = shownRows(rows, { keys: ['completed'], sort: 'completed', places: [], limit: 8 });
    expect(shown.rows).toHaveLength(8);
    expect(shown.basis).toBe('ranking');
    expect(shown.withFigure).toBe(15);
    expect(shown.rows[0]!.place).toBe('Lagos');
    expect(shown.rows.every((r) => r.cells.completed!.status === 'reported')).toBe(true);
  });

  it('shows chosen places even when they reported none or gave no figure', () => {
    const none = rows.find((r) => r.cells.completed!.status === 'none')!.place;
    const missing = rows.find((r) => r.cells.completed!.status === 'not-available')!.place;
    const shown = shownRows(rows, { keys: ['completed'], sort: 'completed', places: ['Lagos', none, missing], limit: 5 });
    expect(shown.basis).toBe('chosen');
    expect(shown.rows.map((r) => r.place)).toEqual(['Lagos', none, missing].sort((a, b) => (a === 'Lagos' ? -1 : b === 'Lagos' ? 1 : a.localeCompare(b))));
  });

  it('compares both measures without losing a state that has only one', () => {
    const both = shownRows(rows, { keys: ['completed', 'underConstruction'], sort: 'completed', places: [], limit: 'all' });
    const either = rows.filter((r) => r.cells.completed!.status === 'reported' || r.cells.underConstruction!.status === 'reported');
    expect(both.rows).toHaveLength(either.length);
    expect(sortRows(rows, 'name', []).map((r) => r.place)).toEqual([...rows.map((r) => r.place)].sort((a, b) => a.localeCompare(b)));
  });

  it('gives a share of the reported total, not of all homes in Nigeria', () => {
    const [first] = findingsFor(rows, completed);
    expect(first).toBe('Lagos accounted for 26% of reported homes completed.');
  });

  it('writes the status of every figure into the current-view download', () => {
    const csv = viewCsv(ahcn, { period: '2024' }, rows, ['completed', 'underConstruction']).trim().split('\r\n');
    expect(csv).toHaveLength(37);
    expect(csv[0]).toContain('Homes completed: status');
    expect(csv.some((l) => l.includes('Reported none'))).toBe(true);
    expect(csv.some((l) => l.includes('No figure provided'))).toBe(true);
  });
});
