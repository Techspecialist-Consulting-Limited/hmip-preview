/** Research reports written from HMIP datasets. A report reads its figures from the dataset, so the two always agree. */
export interface Report {
  id: string;
  title: string;
  summary: string;
  datasetId: string;
  published: string;
}

export const REPORTS: Report[] = [
  {
    id: 'housing-construction-2024',
    title: 'Housing construction by state housing corporations, 2024',
    summary: 'What state housing corporations reported completing and building in 2024, and what the figures leave out.',
    datasetId: 'housing-construction-by-state-2024',
    published: '2026',
  },
];
