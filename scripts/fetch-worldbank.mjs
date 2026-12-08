// Takes a local snapshot of the World Bank series HMIP shows, so the app never
// depends on the live API. Run it to refresh, then review the diff.
//   node scripts/fetch-worldbank.mjs
import { writeFileSync } from 'node:fs';

const FROM = 2000;
const NATIONAL = ['SP.POP.TOTL', 'SP.URB.TOTL', 'SP.URB.TOTL.IN.ZS', 'SP.URB.GROW', 'EN.POP.SLUM.UR.ZS', 'FR.INR.LEND'];
// Series the World Bank also publishes for urban and rural areas.
const SPLIT = ['EG.ELC.ACCS.ZS', 'SH.H2O.BASW.ZS', 'SH.STA.BASS.ZS'];
const codes = [
  ...NATIONAL.map((code) => [code, code, 'NG']),
  ...SPLIT.flatMap((code) => [
    [code, code, 'NG'],
    [code, code.replace('.ZS', '.UR.ZS'), 'urban'],
    [code, code.replace('.ZS', '.RU.ZS'), 'rural'],
  ]),
];

const series = {};
let updated = '';
for (const [id, code, area] of codes) {
  const response = await fetch(`https://api.worldbank.org/v2/country/NG/indicator/${code}?format=json&per_page=200`);
  const [info, rows] = await response.json();
  if (!rows) throw new Error(`No data for ${code}`);
  updated = info.lastupdated;
  // Years without a published value are left out, never filled in.
  const values = rows
    .filter((r) => r.value !== null && Number(r.date) >= FROM)
    .map((r) => [Number(r.date), Math.round(r.value * 10000) / 10000])
    .sort((a, b) => a[0] - b[0]);
  (series[id] ??= {})[area] = values;
  console.log(code, values.length, 'years');
}

const snapshot = { retrieved: new Date().toISOString().slice(0, 10), updated, series };
writeFileSync(new URL('../src/data/market/worldbank.json', import.meta.url), JSON.stringify(snapshot) + '\n');
