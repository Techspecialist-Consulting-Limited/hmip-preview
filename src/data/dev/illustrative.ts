/**
 * Illustrative datasets for the presentation build. The figures are invented, realistic in size and consistent
 * with each other. They are not official statistics and are never attributed to an institution.
 * This file is left out of `npm run build`; actual datasets live in src/data/market.
 */
import type { TableCell, TableDataset, TableRecord } from '../../domain/tables';

const source = {
  organisation: 'Illustrative figures',
  title: 'HMIP illustrative dataset',
  kind: 'Illustrative',
  licence: 'Invented for demonstration. Not for citation.',
  published: '2026',
};

/** Repeatable pseudo-random numbers, so every build shows the same figures. */
function noise(seed: string) {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

const reported = (value: number): TableCell => ({ status: 'reported', value, original: String(value) });
const round = (v: number, to: number) => Math.round(v / to) * to;

const YEARS = ['2019', '2020', '2021', '2022', '2023', '2024', '2025'];

/** Base value in the first year, grown each year by a shared factor with a small difference for each place. */
function series(opts: {
  places: Record<string, number>;
  groups?: Record<string, number>;
  growth: number[];
  step: number;
  key: string;
  years?: string[];
}): TableRecord[] {
  const years = opts.years ?? YEARS;
  const groups = Object.entries(opts.groups ?? { '': 1 });
  return Object.entries(opts.places).flatMap(([place, base]) =>
    groups.flatMap(([group, factor]) => {
      let level = base * factor;
      return years.map((period, i) => {
        if (i) level *= opts.growth[i - 1]! * (0.97 + noise(`${opts.key}${place}${group}${period}`) * 0.06);
        return { place, period, ...(group ? { group } : {}), values: { value: reported(round(level, opts.step)) } };
      });
    }),
  );
}

const base = {
  source,
  illustrative: true,
  files: [],
  related: { datasets: [] as string[], reports: [] as string[] },
};

export const illustrative: TableDataset[] = [
  {
    ...base,
    id: 'sale-prices-by-city',
    title: 'Home sale prices by city, 2019 to 2025',
    category: 'Property prices',
    summary: 'Typical asking prices of homes for sale in eight cities, each year from 2019.',
    description: 'The typical asking price of a home for sale, by city and type of home. An asking price is what a seller wants, not what a buyer pays.',
    placeLabel: 'City',
    groupLabel: 'Type of home',
    measures: [{ key: 'value', label: 'Typical asking price', format: 'naira', noun: 'naira' }],
    periods: YEARS,
    coverage: 'Eight cities',
    coverageKind: 'City',
    methodology: ['Each figure is the typical asking price for one type of home in one city and year.', 'Prices are in current naira, not adjusted for inflation.'],
    limitations: ['Asking prices are not sale prices.', 'A city figure does not describe every neighbourhood in it.'],
    related: { datasets: ['rents-by-city', 'building-material-costs'], reports: [] },
    records: series({
      key: 'sale',
      step: 100_000,
      places: { Lagos: 22e6, Abuja: 25e6, 'Port Harcourt': 18e6, Ibadan: 12e6, Kano: 10e6, Enugu: 11e6, 'Benin City': 11e6, Kaduna: 9e6 },
      groups: { '2-bedroom apartment': 1, '3-bedroom apartment': 1.5, '4-bedroom detached house': 2.7 },
      growth: [1.08, 1.1, 1.15, 1.3, 1.35, 1.18],
    }),
  },
  {
    ...base,
    id: 'rents-by-city',
    title: 'Yearly rents by city, 2019 to 2025',
    category: 'Rental prices',
    summary: 'Typical yearly rent for apartments in eight cities, each year from 2019.',
    description: 'The typical rent asked for an apartment for one year, by city and number of bedrooms.',
    placeLabel: 'City',
    groupLabel: 'Type of home',
    measures: [{ key: 'value', label: 'Typical yearly rent', format: 'naira', noun: 'naira' }],
    periods: YEARS,
    coverage: 'Eight cities',
    coverageKind: 'City',
    methodology: ['Each figure is the typical rent asked for one year.', 'Rents are in current naira, not adjusted for inflation.'],
    limitations: ['Asking rents are not the rents tenants agree.', 'A city figure does not describe every neighbourhood in it.'],
    related: { datasets: ['sale-prices-by-city'], reports: [] },
    records: series({
      key: 'rent',
      step: 50_000,
      places: { Lagos: 1.5e6, Abuja: 1.6e6, 'Port Harcourt': 1e6, Ibadan: 0.6e6, Kano: 0.5e6, Enugu: 0.55e6, 'Benin City': 0.6e6, Kaduna: 0.5e6 },
      groups: { '1-bedroom apartment': 0.7, '2-bedroom apartment': 1, '3-bedroom apartment': 1.4 },
      growth: [1.05, 1.07, 1.12, 1.22, 1.28, 1.15],
    }),
  },
  {
    ...base,
    id: 'building-material-costs',
    title: 'Building material costs, 2019 to 2025',
    category: 'Building materials',
    summary: 'The price of cement, iron rods and sharp sand in four cities, each year from 2019.',
    description: 'What a builder pays for common materials, by city. Material prices are a large part of the cost of building a home.',
    placeLabel: 'City',
    groupLabel: 'Material',
    measures: [{ key: 'value', label: 'Price', format: 'naira', noun: 'naira' }],
    periods: YEARS,
    coverage: 'Four cities',
    coverageKind: 'City',
    methodology: ['Each figure is the usual price for one unit of the material.', 'Prices are in current naira, not adjusted for inflation.'],
    limitations: ['Prices differ between suppliers and change during the year.'],
    related: { datasets: ['sale-prices-by-city', 'new-homes-by-zone'], reports: [] },
    records: series({
      key: 'material',
      step: 50,
      places: { Lagos: 1, Abuja: 1.03, Kano: 0.96, 'Port Harcourt': 1.06 },
      groups: { 'Cement, 50 kg bag': 2900, 'Iron rod, 12 mm': 3300, 'Sharp sand, one truck': 55000 },
      growth: [1.06, 1.35, 1.2, 1.45, 1.5, 1.12],
    }),
  },
  {
    ...base,
    id: 'new-homes-by-zone',
    title: 'New homes built by zone, 2019 to 2025',
    category: 'Housing supply',
    summary: 'The estimated number of new homes finished each year in the six geopolitical zones.',
    description: 'How many new homes were finished each year, by zone. It shows where new housing is being added.',
    placeLabel: 'Zone',
    measures: [{ key: 'value', label: 'New homes finished', format: 'count', noun: 'homes' }],
    periods: YEARS,
    coverage: 'Six geopolitical zones',
    coverageKind: 'Zone',
    methodology: ['Each figure is an estimate of homes finished in the zone during the year.'],
    limitations: ['Estimates cover new homes only. They do not count homes that were repaired or rebuilt.'],
    related: { datasets: ['housing-construction-by-state-2024', 'building-material-costs'], reports: ['housing-construction-2024'] },
    records: series({
      key: 'supply',
      step: 100,
      places: { 'South West': 46000, 'North Central': 30000, 'South South': 24000, 'South East': 21000, 'North West': 28000, 'North East': 12000 },
      growth: [0.93, 1.04, 1.06, 0.97, 1.03, 1.05],
    }),
  },
  {
    ...base,
    id: 'home-loans-by-lender',
    title: 'Home loans issued, by lender type, 2019 to 2025',
    category: 'Housing finance',
    summary: 'How many home loans were issued each year, and their average size, by type of lender.',
    description: 'The number of home loans issued and the average loan, for each type of lender.',
    placeLabel: 'Lender type',
    measures: [
      { key: 'loans', label: 'Home loans issued', format: 'count', noun: 'loans' },
      { key: 'average', label: 'Average loan', format: 'naira', noun: 'naira' },
    ],
    periods: YEARS,
    coverage: 'Three types of lender',
    coverageKind: 'Lender type',
    methodology: ['Loans are counted in the year they were issued.', 'The average loan is in current naira.'],
    limitations: ['The figures do not show how many loans were repaid.'],
    related: { datasets: ['lending-rate', 'sale-prices-by-city'], reports: [] },
    records: (() => {
      const loans = series({ key: 'loans', step: 10, places: { 'Commercial banks': 3200, 'Primary mortgage banks': 2100, 'Other lenders': 900 }, growth: [0.9, 1.08, 1.12, 1.05, 1.1, 1.14] });
      const avg = series({ key: 'avg', step: 100_000, places: { 'Commercial banks': 14e6, 'Primary mortgage banks': 9e6, 'Other lenders': 6e6 }, growth: [1.06, 1.1, 1.14, 1.25, 1.3, 1.16] });
      return loans.map((r, i) => ({ ...r, values: { loans: r.values.value!, average: avg[i]!.values.value! } }));
    })(),
  },
  {
    ...base,
    id: 'property-transfers-by-state',
    title: 'Property transfers by state, 2021 to 2025',
    category: 'Property transactions',
    summary: 'How many property transfers were registered each year in eight states.',
    description: 'The number of property transfers registered by the state, each year. A transfer is the change of owner recorded for a property.',
    placeLabel: 'State',
    measures: [{ key: 'value', label: 'Transfers registered', format: 'count', noun: 'transfers' }],
    periods: ['2021', '2022', '2023', '2024', '2025'],
    coverage: 'Eight states',
    coverageKind: 'State',
    methodology: ['Each figure counts transfers registered in the state during the year.'],
    limitations: ['Many transfers are never registered, so the figures understate property sales.'],
    related: { datasets: ['sale-prices-by-city'], reports: [] },
    records: series({
      key: 'transfers',
      step: 10,
      years: ['2021', '2022', '2023', '2024', '2025'],
      places: { Lagos: 21000, 'FCT (Abuja)': 14500, Rivers: 6200, Oyo: 4800, Kano: 3900, Enugu: 3100, Edo: 3400, Kaduna: 3000 },
      growth: [1.03, 0.96, 1.07, 1.09],
    }),
  },
];
