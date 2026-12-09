/**
 * Reads the AHCN workbook in public/files and writes src/data/market/ahcn.json.
 * Original wording is kept. "None" and "Not available" are never turned into zero.
 * Run: node scripts/import-ahcn.mjs
 */
import { writeFileSync } from 'node:fs';
import { readWorkbook } from './lib/xlsx.mjs';

export const WORKBOOK = 'public/files/ahcn-2024-state-housing-corporations.xlsx';

const clean = (s) => (s ?? '').replace(/\s+/g, ' ').trim();

/** A cell becomes a number only when it is a plain "N units" figure. */
export function cell(original) {
  const text = clean(original);
  const units = /^(\d[\d,]*)(?: units?)?$/i.exec(text);
  if (units) return { status: 'reported', value: Number(units[1].replace(/,/g, '')), original: text };
  if (/^none$/i.test(text)) return { status: 'none', original: text };
  if (/^not available$/i.test(text)) return { status: 'not-available', original: text };
  return { status: 'described', original: text };
}

export function importAhcn(path = WORKBOOK) {
  const [summary, detail] = readWorkbook(path);
  const states = summary.rows.slice(1).map((r) => ({
    state: clean(r.B).replace(/ State$/, ''),
    completed: cell(r.C),
    underConstruction: cell(r.D),
  }));
  const notes = new Map();
  let last = '';
  for (const r of detail.rows.slice(2)) {
    const name = clean(r.B).replace(/ State$/, '');
    const own = name || last;
    last = own;
    const entry = notes.get(own) ?? { comment: [], completed: '', underConstruction: '' };
    if (name) {
      entry.completed = clean(r.C);
      entry.underConstruction = clean(r.D);
    }
    if (clean(r.E)) entry.comment.push(clean(r.E));
    notes.set(own, entry);
  }
  return {
    original: {
      file: 'AHCN_2024_WORLD_HABITAT_DAY_WORLD_PRESS_CONFERENCE_Data_20241105_1_tpyz9t.xlsx',
      sheets: [summary.name, detail.name],
      detailTitle: clean(detail.rows[0].A),
    },
    states: states.map((s) => {
      const n = notes.get(s.state);
      // Kept only when the detailed sheet says more than the summary figure does.
      const detailCell = (key, own) => {
        const text = n?.[key];
        if (!text || text === own.original) return undefined;
        const same = cell(text);
        return same.status === 'reported' && own.status === 'reported' && same.value === own.value ? undefined : text;
      };
      return {
        ...s,
        note: n?.comment.join(' ') || undefined,
        detail: {
          completed: detailCell('completed', s.completed),
          underConstruction: detailCell('underConstruction', s.underConstruction),
        },
      };
    }),
  };
}

if (process.argv[1]?.endsWith('import-ahcn.mjs')) {
  const data = importAhcn();
  writeFileSync('src/data/market/ahcn.json', `${JSON.stringify(data, null, 2)}
`);
  const sum = (k) => data.states.reduce((n, s) => n + (s[k].status === 'reported' ? s[k].value : 0), 0);
  console.log(data.states.length, 'states; completed', sum('completed'), '; under construction', sum('underConstruction'));
}
