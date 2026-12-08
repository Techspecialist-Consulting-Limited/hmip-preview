import type { LoanProgramme } from '../domain/loans';

/** Published terms. Provenance is recorded in docs/DATA.md. */
export const loanProgrammes: LoanProgramme[] = [
  {
    id: 'nhf',
    name: 'National Housing Fund (NHF) mortgage',
    shortName: 'NHF',
    annualRate: 0.06,
    minLoan: 0,
    maxLoan: 50_000_000,
    maxYears: 30,
    minDepositShare: 0.1,
    whoCanApply: 'People who have paid into the National Housing Fund for at least six months.',
    source: {
      label: 'TVC News report of Federal Mortgage Bank of Nigeria terms',
      url: 'https://www.tvcnews.tv/how-to-get-mortgage-loan-of-up-to-%E2%82%A650m-from-fmbn-at-6-interest/',
      checked: '2026-12-08',
    },
  },
  {
    id: 'mreif',
    name: 'MOFI Real Estate Investment Fund (MREIF) mortgage',
    shortName: 'MREIF',
    annualRate: 0.0975,
    minLoan: 10_000_000,
    maxLoan: 100_000_000,
    maxYears: 20,
    minDepositShare: 0.1,
    whoCanApply: 'Salaried workers and business owners buying a completed home. These are Sterling Bank’s terms.',
    source: { label: 'Sterling Bank MREIF Home Loan', url: 'https://sterling.ng/mreif/', checked: '2026-12-08' },
  },
];
