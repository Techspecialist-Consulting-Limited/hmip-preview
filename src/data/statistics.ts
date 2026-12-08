/** Sourced indicators. Add one only with its period and source (docs/DATA.md). */
export interface Indicator {
  id: string;
  group: 'Housing need' | 'People and cities' | 'Living conditions';
  label: string;
  /** What is counted, in plain words. World Bank definitions come from its indicator records. */
  definition: string;
  value: string;
  period: number;
  source: { label: string; url: string };
}

const worldBank = (code: string) => ({
  label: 'World Bank',
  url: `https://data.worldbank.org/indicator/${code}?locations=NG`,
});

export const indicators: Indicator[] = [
  {
    id: 'deficit',
    group: 'Housing need',
    label: 'Estimated shortfall of homes',
    definition: 'Estimate released by a federal government technical committee on housing data.',
    value: '14.9 million',
    period: 2025,
    source: {
      label: 'Federal Ministry of Information and National Orientation',
      url: 'https://fmino.gov.ng/fgs-technical-committee-releases-new-housing-data-pegs-deficit-at-15-million-units/',
    },
  },
  { id: 'population', group: 'People and cities', label: 'Population', definition: 'Everyone living in Nigeria, as a mid-year estimate.', value: '237.5 million', period: 2025, source: worldBank('SP.POP.TOTL') },
  { id: 'urban', group: 'People and cities', label: 'People living in urban areas', definition: 'Share of the population in areas that national statistics offices class as urban.', value: '63.8%', period: 2025, source: worldBank('SP.URB.TOTL.IN.ZS') },
  { id: 'urban-growth', group: 'People and cities', label: 'Yearly growth of the urban population', definition: 'How much the number of people in urban areas rose in one year.', value: '3.3%', period: 2025, source: worldBank('SP.URB.GROW') },
  { id: 'slums', group: 'Living conditions', label: 'Urban residents living in slums', definition: 'Their home lacks at least one of: clean water, proper toilets, enough space, a durable structure or secure tenure.', value: '48.5%', period: 2022, source: worldBank('EN.POP.SLUM.UR.ZS') },
  { id: 'electricity', group: 'Living conditions', label: 'People with electricity', definition: 'Share of the population with access to electricity.', value: '62.5%', period: 2024, source: worldBank('EG.ELC.ACCS.ZS') },
  { id: 'water', group: 'Living conditions', label: 'People with at least basic drinking water', definition: 'Water from a protected source, no more than 30 minutes to collect, there and back.', value: '82.2%', period: 2024, source: worldBank('SH.H2O.BASW.ZS') },
  { id: 'sanitation', group: 'Living conditions', label: 'People with at least basic sanitation', definition: 'A hygienic toilet that is not shared with other households.', value: '47.9%', period: 2024, source: worldBank('SH.STA.BASS.ZS') },
];
