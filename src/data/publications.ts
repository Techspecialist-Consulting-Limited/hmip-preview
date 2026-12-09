export interface Publication {
  title: string;
  publisher: string;
  /** Year, or the day when the publisher gives one. */
  date: string;
  summary: string;
  url: string;
}

export const publications: Publication[] = [
  {
    title: 'New housing data puts the 2025 deficit at about 15 million homes',
    publisher: 'Federal Ministry of Information and National Orientation',
    date: '26 January 2026',
    summary: 'Announces the housing deficit estimate released by the National Housing Data Technical Committee.',
    url: 'https://fmino.gov.ng/fgs-technical-committee-releases-new-housing-data-pegs-deficit-at-15-million-units/',
  },
  {
    title: 'Bridging the Housing and Urban Development Divide',
    publisher: 'Nigerian Economic Summit Group',
    date: '2024',
    summary: 'A report on housing and urban development in Nigeria.',
    url: 'https://app.nesgroup.org/download_resource_documents/Bridging%20the%20Housing%20and%20Urban%20Development%20Divide._1713876197.pdf',
  },
  {
    title: 'Nigeria: Developing Housing Finance',
    publisher: 'World Bank',
    date: '2016',
    summary: 'A review of how housing is financed in Nigeria.',
    url: 'https://documents1.worldbank.org/curated/en/102491481528326920/pdf/110897-WP-P131973-PUBLIC-HousingFinanceNigeriaweb.pdf',
  },
];
