/** The one set of published figures every page reads. Provenance: docs/DATA.md. */
import type { Indicator, Observation, Source } from '../../domain/indicators';
import snapshot from './worldbank.json';

const worldBank = (code: string): Source => ({
  id: 'world-bank',
  organisation: 'World Bank',
  title: 'World Development Indicators',
  url: `https://data.worldbank.org/indicator/${code}?locations=NG`,
  kind: 'International estimate',
  licence: 'Creative Commons Attribution 4.0 (CC BY 4.0)',
  published: snapshot.updated,
  retrieved: snapshot.retrieved,
});

export const survey: Source = {
  id: 'nbs-ghs',
  organisation: 'National Bureau of Statistics',
  title: 'General Household Survey Panel, Wave 5, 2023/2024',
  url: 'https://microdata.worldbank.org/index.php/catalog/6410',
  kind: 'Household survey',
  licence: 'No reuse licence is stated in the report. Cite the National Bureau of Statistics.',
  published: '2024',
  retrieved: '2026-12-08',
};

export const ministry: Source = {
  id: 'fmino',
  organisation: 'Federal Ministry of Information and National Orientation',
  title: 'Announcement by the National Housing Data Technical Committee',
  url: 'https://fmino.gov.ng/fgs-technical-committee-releases-new-housing-data-pegs-deficit-at-15-million-units/',
  kind: 'Government estimate',
  licence: 'No reuse licence is stated. Cite the ministry.',
  published: '2026-01-26',
  retrieved: '2026-12-08',
};

type Series = Record<string, number[][]>;
const worldBankSeries = (code: string): Observation[] =>
  Object.entries((snapshot.series as unknown as Record<string, Series>)[code]!).flatMap(([area, values]) =>
    values.map(([year, value]) => ({ area, period: String(year), year: year!, value: value! })),
  );

type Meta = Pick<Indicator, 'id' | 'name' | 'category' | 'unit' | 'definition' | 'notes'>;
const fromWorldBank = (code: string, meta: Meta): Indicator => ({
  ...meta,
  source: worldBank(code),
  reference: code,
  observations: worldBankSeries(code),
});

// Table values in the order Nigeria, six zones, urban, rural.
const SURVEY_AREAS = ['NG', 'NG-Z-NC', 'NG-Z-NE', 'NG-Z-NW', 'NG-Z-SE', 'NG-Z-SS', 'NG-Z-SW', 'urban', 'rural'];
const SURVEY_NOTE = 'A survey of 4,715 households interviewed between July 2023 and March 2024. A survey estimate has a margin of error, which the report does not print for these tables.';
const fromSurvey = (reference: string, values: number[], meta: Omit<Meta, 'notes' | 'unit'> & { notes?: string }): Indicator => ({
  ...meta,
  unit: 'percent',
  notes: meta.notes ? `${meta.notes} ${SURVEY_NOTE}` : SURVEY_NOTE,
  source: survey,
  reference,
  observations: values.map((value, i) => ({ area: SURVEY_AREAS[i]!, period: '2023/24', year: 2024, value })),
});

export const indicators: Indicator[] = [
  {
    id: 'deficit',
    name: 'Estimated number of additional homes needed',
    category: 'Housing need',
    unit: 'homes',
    definition: 'The number of homes Nigeria needs but does not have. This estimate is based on how many people share each room.',
    notes: 'Released by the National Housing Data Technical Committee, which the Nigeria Mortgage Refinance Company coordinates. The announcement does not give the people-per-room limit used, or figures for states. Earlier published estimates used other methods and cannot be compared with this one.',
    source: ministry,
    reference: 'Announcement of 26 January 2026',
    observations: [{ area: 'NG', period: '2025', year: 2025, value: 14_925_000 }],
  },
  fromSurvey('Appendix Table 3.1', [70.4, 82.1, 84.7, 88.2, 68.9, 52.0, 47.4, 49.1, 80.1], {
    id: 'own',
    name: 'Households that own their homes',
    category: 'Home ownership',
    definition: 'Share of households that own the home they live in.',
    notes: 'The survey records ownership as the household reports it. It does not check title documents.',
  }),
  fromSurvey('Appendix Table 3.1', [18.4, 13.0, 9.3, 3.1, 24.1, 24.3, 38.3, 40.2, 8.5], {
    id: 'rent',
    name: 'Households that rent their homes',
    category: 'Home ownership',
    definition: 'Share of households that pay rent for the home they live in.',
  }),
  fromSurvey('Appendix Table 3.5', [61.5, 50.9, 29.3, 38.5, 88.4, 85.2, 72.6, 84.1, 51.1], {
    id: 'walls',
    name: 'Homes with cement or concrete outer walls',
    category: 'Living conditions',
    definition: 'Share of households whose home has outer walls made mainly of cement or concrete.',
  }),
  fromSurvey('Appendix Table 3.9', [53.6, 46.8, 29.5, 32.1, 74.6, 65.7, 71.7, 82.2, 40.4], {
    id: 'electricity-households',
    name: 'Households with electricity',
    category: 'Living conditions',
    definition: 'Share of households that have electricity from any source.',
    notes: 'The table gives households without electricity; HMIP subtracts that share from 100. This differs from the World Bank figure, which counts people.',
  }),
  fromWorldBank('EG.ELC.ACCS.ZS', {
    id: 'electricity',
    name: 'People with access to electricity',
    category: 'Living conditions',
    unit: 'percent',
    definition: 'Share of the population with access to electricity.',
    notes: 'Counts people, not households. It does not show how many hours a day electricity is available.',
  }),
  fromWorldBank('SH.H2O.BASW.ZS', {
    id: 'water',
    name: 'People with at least basic drinking water',
    category: 'Living conditions',
    unit: 'percent',
    definition: 'Share of people who get drinking water from a protected source, with no more than 30 minutes to collect it, there and back.',
    notes: 'Estimated by the WHO and UNICEF monitoring programme from surveys and censuses.',
  }),
  fromWorldBank('SH.STA.BASS.ZS', {
    id: 'sanitation',
    name: 'People with at least basic sanitation',
    category: 'Living conditions',
    unit: 'percent',
    definition: 'Share of people who use a hygienic toilet that is not shared with other households.',
    notes: 'Estimated by the WHO and UNICEF monitoring programme from surveys and censuses.',
  }),
  fromWorldBank('EN.POP.SLUM.UR.ZS', {
    id: 'slums',
    name: 'City and town residents living in slums',
    category: 'Living conditions',
    unit: 'percent',
    definition: 'Share of urban residents whose home lacks at least one of: clean water, a proper toilet, enough space, a durable structure or secure tenure.',
    notes: 'Not published for every year. Estimated by UN-Habitat.',
  }),
  fromWorldBank('SP.POP.TOTL', {
    id: 'population',
    name: 'Population',
    category: 'Population',
    unit: 'people',
    definition: 'Everyone living in Nigeria, estimated for the middle of the year.',
    notes: 'An estimate, not a census count.',
  }),
  fromWorldBank('SP.URB.TOTL', {
    id: 'urban-population',
    name: 'People living in towns and cities',
    category: 'Population',
    unit: 'people',
    definition: 'Number of people living in areas classed as urban, meaning towns and cities.',
    notes: 'Countries define "urban" differently. The World Bank bases this on United Nations estimates.',
  }),
  fromWorldBank('SP.URB.TOTL.IN.ZS', {
    id: 'urban-share',
    name: 'Share of people living in towns and cities',
    category: 'Population',
    unit: 'percent',
    definition: 'People living in areas classed as urban, meaning towns and cities, as a share of the whole population.',
    notes: 'Countries define "urban" differently. The World Bank bases this on United Nations estimates.',
  }),
  fromWorldBank('SP.URB.GROW', {
    id: 'urban-growth',
    name: 'Yearly growth of the town and city population',
    category: 'Population',
    unit: 'percent a year',
    definition: 'How much the number of people in towns and cities rose in one year.',
    notes: 'The rise includes births, people moving from rural areas and places newly classed as urban.',
  }),
  fromWorldBank('FR.INR.LEND', {
    id: 'lending-rate',
    name: 'Average bank lending rate',
    category: 'Housing finance',
    unit: 'percent a year',
    definition: 'The interest rate banks usually charge businesses and individuals for short and medium-term loans.',
    notes: 'This is not a home loan rate. Home loan programmes set their own rates.',
  }),
];

export const indicatorById = (id: string) => indicators.find((i) => i.id === id);
