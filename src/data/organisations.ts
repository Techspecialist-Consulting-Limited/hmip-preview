export const ORGANISATION_GROUPS = ['Mortgage lenders', 'Housing agencies', 'Developers', 'Property professionals', 'Regulators', 'Data and statistics'] as const;

export interface Organisation {
  name: string;
  short: string;
  group: (typeof ORGANISATION_GROUPS)[number];
  role: string;
  /** Official website. Every address here was checked and responded. */
  website?: string;
}

export const organisations: Organisation[] = [
  { group: 'Mortgage lenders', short: 'NMRC', name: 'Nigeria Mortgage Refinance Company', role: 'Buys home loans from lenders, so that they have money to lend again. It does not lend to the public.', website: 'https://nmrc.com.ng/' },
  { group: 'Mortgage lenders', short: 'FMBN', name: 'Federal Mortgage Bank of Nigeria', role: 'Manages the National Housing Fund and its mortgage. Loans are given through accredited mortgage banks.', website: 'https://fmbn.gov.ng/' },
  { group: 'Mortgage lenders', short: 'MREIF', name: 'MOFI Real Estate Investment Fund', role: 'Provides home loans at 9.75% a year through participating banks. Sponsored by the Ministry of Finance Incorporated (MOFI).', website: 'https://www.mreif.com.ng/' },
  { group: 'Mortgage lenders', short: 'Sterling', name: 'Sterling Bank', role: 'A bank that offers the MREIF home loan.', website: 'https://sterling.ng/mreif/' },
  { group: 'Housing agencies', short: 'FMHUD', name: 'Federal Ministry of Housing and Urban Development', role: 'Sets national housing and urban development policy.', website: 'https://fmhud.gov.ng/' },
  { group: 'Housing agencies', short: 'FHA', name: 'Federal Housing Authority', role: 'Develops housing estates for the federal government.', website: 'https://fha.gov.ng/' },
  { group: 'Developers', short: 'REDAN', name: 'Real Estate Developers Association of Nigeria', role: 'The association of property developers.', website: 'https://redanonline.org/' },
  { group: 'Property professionals', short: 'NIESV', name: 'Nigerian Institution of Estate Surveyors and Valuers', role: 'The professional body for estate surveyors and valuers.', website: 'https://niesv.org.ng/' },
  { group: 'Property professionals', short: 'ESVARBON', name: 'Estate Surveyors and Valuers Registration Board of Nigeria', role: 'Registers estate surveyors and valuers.', website: 'https://www.esvarbon.gov.ng/' },
  { group: 'Property professionals', short: 'NIA', name: 'Nigerian Institute of Architects', role: 'The professional body for architects.', website: 'https://www.nia.ng/' },
  { group: 'Property professionals', short: 'CORBON', name: 'Council of Registered Builders of Nigeria', role: 'Registers builders.', website: 'https://www.corbon.gov.ng/' },
  { group: 'Property professionals', short: 'COREN', name: 'Council for the Regulation of Engineering in Nigeria', role: 'Registers engineers.', website: 'https://coren.gov.ng/' },
  { group: 'Property professionals', short: 'TOPREC', name: 'Town Planners Registration Council of Nigeria', role: 'Registers town planners.', website: 'https://www.toprec.gov.ng/' },
  { group: 'Regulators', short: 'CBN', name: 'Central Bank of Nigeria', role: 'Regulates banks, including mortgage banks.', website: 'https://www.cbn.gov.ng/' },
  { group: 'Regulators', short: 'PenCom', name: 'National Pension Commission', role: 'Regulates pensions, including the use of pension savings for a home loan deposit.', website: 'https://www.pencom.gov.ng/' },
  { group: 'Data and statistics', short: 'NBS', name: 'National Bureau of Statistics', role: 'Publishes official national statistics, including household surveys.', website: 'https://nigerianstat.gov.ng/' },
];
