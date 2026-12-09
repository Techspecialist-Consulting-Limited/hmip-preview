export interface LoanProgramme {
  id: string;
  name: string;
  shortName: string;
  provider: string;
  annualRate: number;
  minLoan: number;
  maxLoan: number;
  maxYears: number;
  minDepositShare: number;
  /** `published`: the lender states it. `assumed`: not stated, so the calculator uses this share. */
  depositBasis: 'published' | 'assumed';
  whoCanApply: string;
  howToApply: string;
  applyUrl: string;
  sources: { label: string; url: string }[];
  checked: string;
}

/** Share of monthly income assumed available for repayments. */
export const REPAYMENT_SHARE = 1 / 3;

export function monthlyRepayment(loan: number, annualRate: number, years: number): number {
  const months = years * 12;
  if (loan <= 0 || months <= 0) return 0;
  const r = annualRate / 12;
  return r === 0 ? loan / months : (loan * r) / (1 - (1 + r) ** -months);
}

/** Total paid back over the whole period, and how much of it is interest. */
export function repaymentTotals(loan: number, annualRate: number, years: number) {
  const monthly = monthlyRepayment(loan, annualRate, years);
  const total = monthly * years * 12;
  return { monthly, total, interest: Math.max(0, total - loan) };
}

export function loanFromRepayment(payment: number, annualRate: number, years: number): number {
  const months = years * 12;
  if (payment <= 0 || months <= 0) return 0;
  const r = annualRate / 12;
  return r === 0 ? payment * months : (payment * (1 - (1 + r) ** -months)) / r;
}

export interface Affordability {
  /** `below-minimum`: income supports less than the programme lends. */
  status: 'ok' | 'below-minimum';
  /** What income alone supports, up to the programme ceiling. */
  borrow: number;
  monthlyAtBorrow: number;
  cappedByProgramme: boolean;
  /** Repayment period used, in years. */
  term: number;
  /** The price that full loan reaches, and the deposit it takes to get there. */
  reachPrice: number;
  reachDeposit: number;
  /** Only when savings are given. Nothing is assumed about a deposit otherwise. */
  withSavings?: {
    /** `deposit-too-small`: savings cannot support even the smallest loan. */
    status: 'ok' | 'deposit-too-small';
    price: number;
    loan: number;
    monthly: number;
    /** Extra savings needed to use the full borrowing capacity. */
    shortfall: number;
    /** Smallest deposit the programme's minimum loan requires. */
    smallestDeposit: number;
  };
}

export function affordability(
  monthlyIncome: number,
  programme: LoanProgramme,
  savings = 0,
  years = programme.maxYears,
): Affordability {
  const term = Math.min(Math.max(years, 1), programme.maxYears);
  const { annualRate, minLoan, maxLoan, minDepositShare: share } = programme;
  const supported = loanFromRepayment(monthlyIncome * REPAYMENT_SHARE, annualRate, term);
  const borrow = Math.min(supported, maxLoan);
  const reachPrice = borrow / (1 - share);
  const result: Affordability = {
    status: borrow < minLoan || borrow <= 0 ? 'below-minimum' : 'ok',
    borrow,
    monthlyAtBorrow: monthlyRepayment(borrow, annualRate, term),
    cappedByProgramme: supported > maxLoan,
    term,
    reachPrice,
    reachDeposit: reachPrice - borrow,
  };
  if (result.status === 'ok' && savings > 0) {
    // The price is limited both by what can be borrowed and by the deposit share savings must cover.
    const price = Math.min(borrow + savings, savings / share);
    const loan = price - savings;
    result.withSavings = {
      status: loan < minLoan ? 'deposit-too-small' : 'ok',
      price,
      loan,
      monthly: monthlyRepayment(loan, annualRate, term),
      shortfall: Math.max(0, result.reachDeposit - savings),
      smallestDeposit: (minLoan * share) / (1 - share),
    };
  }
  return result;
}
