export const ORGANISATION_GROUPS = ['Housing finance', 'Government agencies', 'Professionals and developers'] as const;

export interface Organisation {
  name: string;
  short: string;
  group: (typeof ORGANISATION_GROUPS)[number];
  role: string;
  /** Left out when the site did not respond to a check. */
  website?: string;
}

export const organisations: Organisation[] = [
  { group: 'Housing finance', short: 'NMRC', name: 'Nigeria Mortgage Refinance Company', role: 'Refinances home loans, so that lenders have money to lend again.', website: 'https://nmrc.com.ng/' },
  { group: 'Housing finance', short: 'FMBN', name: 'Federal Mortgage Bank of Nigeria', role: 'Runs the National Housing Fund and its mortgage.' },
  { group: 'Housing finance', short: 'MOFI', name: 'Ministry of Finance Incorporated', role: 'Sponsors the MOFI Real Estate Investment Fund (MREIF).', website: 'https://mofi.com.ng/' },
  { group: 'Government agencies', short: 'FMHUD', name: 'Federal Ministry of Housing and Urban Development', role: 'Sets national housing and urban development policy.' },
  { group: 'Government agencies', short: 'FHA', name: 'Federal Housing Authority', role: 'Develops federal government housing estates.' },
  { group: 'Government agencies', short: 'CBN', name: 'Central Bank of Nigeria', role: 'Regulates banks, including mortgage banks.', website: 'https://www.cbn.gov.ng/' },
  { group: 'Government agencies', short: 'PenCom', name: 'National Pension Commission', role: 'Regulates pensions, including the use of pension savings for a home loan deposit.', website: 'https://www.pencom.gov.ng/' },
  { group: 'Government agencies', short: 'NBS', name: 'National Bureau of Statistics', role: 'Publishes official national statistics.' },
  { group: 'Professionals and developers', short: 'REDAN', name: 'Real Estate Developers Association of Nigeria', role: 'Association of property developers.', website: 'https://redanonline.org/' },
  { group: 'Professionals and developers', short: 'NIESV', name: 'Nigerian Institution of Estate Surveyors and Valuers', role: 'Professional body for estate surveyors and valuers.', website: 'https://niesv.org.ng/' },
  { group: 'Professionals and developers', short: 'ESVARBON', name: 'Estate Surveyors and Valuers Registration Board of Nigeria', role: 'Registers estate surveyors and valuers.', website: 'https://www.esvarbon.gov.ng/' },
  { group: 'Professionals and developers', short: 'NIA', name: 'Nigerian Institute of Architects', role: 'Professional body for architects.', website: 'https://www.nia.ng/' },
  { group: 'Professionals and developers', short: 'CORBON', name: 'Council of Registered Builders of Nigeria', role: 'Registers builders.', website: 'https://www.corbon.gov.ng/' },
  { group: 'Professionals and developers', short: 'COREN', name: 'Council for the Regulation of Engineering in Nigeria', role: 'Registers engineers.', website: 'https://coren.gov.ng/' },
  { group: 'Professionals and developers', short: 'TOPREC', name: 'Town Planners Registration Council of Nigeria', role: 'Registers town planners.', website: 'https://www.toprec.gov.ng/' },
];
