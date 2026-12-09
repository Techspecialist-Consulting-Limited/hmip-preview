import type { LoanProgramme } from '../domain/loans';

/**
 * Published terms, from the lenders' own pages. Provenance is recorded in docs/DATA.md.
 * `depositBasis`: "published" means the lender states the deposit; "assumed" means
 * it does not, and the calculator uses 10% so a result can be shown.
 */
export const loanProgrammes: LoanProgramme[] = [
  {
    id: 'nhf',
    name: 'National Housing Fund (NHF) mortgage',
    shortName: 'NHF',
    provider: 'Federal Mortgage Bank of Nigeria (FMBN), through accredited mortgage banks',
    annualRate: 0.06,
    minLoan: 0,
    maxLoan: 50_000_000,
    maxYears: 30,
    minDepositShare: 0.1,
    depositBasis: 'assumed',
    whoCanApply: 'People who have paid into the National Housing Fund for six months in a row.',
    howToApply: 'Apply through a mortgage bank accredited by FMBN. FMBN lists the documents it requires on its page.',
    applyUrl: 'https://fmbn.gov.ng/products/nhf_mortgage_loan',
    sources: [{ label: 'FMBN: NHF mortgage loan', url: 'https://fmbn.gov.ng/products/nhf_mortgage_loan' }],
    checked: '2026-12-09',
  },
  {
    id: 'mreif',
    name: 'MOFI Real Estate Investment Fund (MREIF) mortgage',
    shortName: 'MREIF',
    provider: 'MREIF, offered by banks such as Sterling Bank',
    annualRate: 0.0975,
    minLoan: 10_000_000,
    maxLoan: 100_000_000,
    maxYears: 20,
    minDepositShare: 0.1,
    depositBasis: 'published',
    whoCanApply: 'Nigerian citizens who meet the income and credit requirements. The home must be a completed residential property.',
    howToApply: 'Apply online on the MREIF website, or through a bank that offers the loan.',
    applyUrl: 'https://www.mreif.com.ng/homebuyers',
    sources: [
      { label: 'MREIF: home buyers', url: 'https://www.mreif.com.ng/homebuyers' },
      { label: 'Sterling Bank: MREIF home loan (loan range)', url: 'https://sterling.ng/mreif/' },
    ],
    checked: '2026-12-09',
  },
];
