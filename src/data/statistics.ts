/** Sourced indicators. Add one only with its period and source (docs/DATA.md). */
export interface Indicator {
  id: string;
  group: 'Housing need' | 'People and cities' | 'Living conditions';
  label: string;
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
    value: '14.9 million',
    period: 2025,
    source: {
      label: 'Federal Ministry of Information and National Orientation',
      url: 'https://fmino.gov.ng/fgs-technical-committee-releases-new-housing-data-pegs-deficit-at-15-million-units/',
    },
  },
  { id: 'population', group: 'People and cities', label: 'Population', value: '237.5 million', period: 2025, source: worldBank('SP.POP.TOTL') },
  { id: 'urban', group: 'People and cities', label: 'People living in urban areas', value: '63.8%', period: 2025, source: worldBank('SP.URB.TOTL.IN.ZS') },
  { id: 'urban-growth', group: 'People and cities', label: 'Yearly growth of the urban population', value: '3.3%', period: 2025, source: worldBank('SP.URB.GROW') },
  { id: 'slums', group: 'Living conditions', label: 'Urban residents living in slums', value: '48.5%', period: 2022, source: worldBank('EN.POP.SLUM.UR.ZS') },
  { id: 'electricity', group: 'Living conditions', label: 'People with electricity', value: '62.5%', period: 2024, source: worldBank('EG.ELC.ACCS.ZS') },
  { id: 'water', group: 'Living conditions', label: 'People with at least basic drinking water', value: '82.2%', period: 2024, source: worldBank('SH.H2O.BASW.ZS') },
  { id: 'sanitation', group: 'Living conditions', label: 'People with at least basic sanitation', value: '47.9%', period: 2024, source: worldBank('SH.STA.BASS.ZS') },
];
