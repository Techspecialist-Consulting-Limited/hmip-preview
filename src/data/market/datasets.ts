/** The data bank. A dataset with indicators is downloadable here; the others are held by their publisher. */
import type { Category, Source } from '../../domain/indicators';
import { indicators, ministry, survey } from './indicators';

export interface Dataset {
  id: string;
  title: string;
  category: Category;
  summary: string;
  source: Source;
  indicatorIds: string[];
  /** For data HMIP does not hold: how to get it from the publisher. */
  access?: { label: string; url: string; terms: string };
}

const sourceOf = (id: string) => indicators.find((i) => i.id === id)!.source;

export const datasets: Dataset[] = [
  {
    id: 'housing-deficit',
    title: 'Nigeria housing deficit estimate',
    category: 'Housing need',
    summary: 'The national estimate of homes Nigeria lacks, for 2025.',
    source: ministry,
    indicatorIds: ['deficit'],
  },
  {
    id: 'household-housing',
    title: 'Household housing by zone, 2023/24',
    category: 'Home ownership',
    summary: 'Home ownership, renting, wall materials and electricity, for urban and rural areas and the six zones.',
    source: survey,
    indicatorIds: ['own', 'rent', 'walls', 'electricity-households'],
  },
  {
    id: 'basic-services',
    title: 'Electricity, water, sanitation and slums',
    category: 'Living conditions',
    summary: 'Yearly estimates from 2000, with urban and rural figures for electricity, water and sanitation.',
    source: sourceOf('electricity'),
    indicatorIds: ['electricity', 'water', 'sanitation', 'slums'],
  },
  {
    id: 'population',
    title: 'Population and urban growth',
    category: 'Population',
    summary: 'Total and urban population, yearly from 2000.',
    source: sourceOf('population'),
    indicatorIds: ['population', 'urban-population', 'urban-share', 'urban-growth'],
  },
  {
    id: 'lending-rate',
    title: 'Bank lending rate',
    category: 'Housing finance',
    summary: 'The average rate banks charge on loans, yearly from 2000.',
    source: sourceOf('lending-rate'),
    indicatorIds: ['lending-rate'],
  },
  {
    id: 'household-survey-records',
    title: 'General Household Survey records, 2023/24',
    category: 'Home ownership',
    summary: 'The anonymised answers of each surveyed household, for researchers who want to do their own analysis.',
    source: survey,
    indicatorIds: [],
    access: {
      label: 'Get the data from the World Bank Microdata Library',
      url: 'https://microdata.worldbank.org/index.php/catalog/6410/get-microdata',
      terms: 'You need a free account and must accept the terms of use. HMIP does not hold these files.',
    },
  },
];

export const datasetById = (id: string) => datasets.find((d) => d.id === id);
export const datasetOf = (indicatorId: string) => datasets.find((d) => d.indicatorIds.includes(indicatorId));
