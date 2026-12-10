import { Select } from './Select';
import { useState } from 'react';
import { loanProgrammes } from '../data/loanProgrammes';
import { formatNaira, formatNairaShort, parseAmount } from '../domain/format';
import { monthlyRepayment, repaymentTotals } from '../domain/loans';
import { RepaymentSplit } from './RepaymentSplit';
import { MoneyInput } from './MoneyInput';
import { Lines, loanLines } from './Lines';
import { ProgrammeChoice } from './ProgrammeChoice';

export function RepaymentCalculator({ initialPrice }: { initialPrice: number }) {
  const start = initialPrice || 30_000_000;
  const [price, setPrice] = useState(start.toLocaleString('en-NG'));
  const [deposit, setDeposit] = useState('');
  const [programme, setProgramme] = useState(() => loanProgrammes.find((p) => start * 0.9 <= p.maxLoan) ?? loanProgrammes.at(-1)!);
  const [years, setYears] = useState(20);

  const term = Math.min(years, programme.maxYears);
  const homePrice = parseAmount(price);
  const minDeposit = Math.ceil(homePrice * programme.minDepositShare);
  // With no deposit entered, show the smallest one allowed and say so.
  const assumed = !parseAmount(deposit);
  const paid = assumed ? minDeposit : parseAmount(deposit);
  const loan = homePrice - paid;
  const monthly = monthlyRepayment(loan, programme.annualRate, term);

  const problem = !homePrice
    ? 'Enter the price of the home.'
    : loan <= 0
      ? 'Your deposit covers the price, so you do not need a loan.'
      : paid < minDeposit
        ? `${programme.shortName} needs a deposit of at least ${formatNaira(minDeposit)}.`
        : loan > programme.maxLoan
          ? `${programme.shortName} lends up to ${formatNairaShort(programme.maxLoan)}. Add ${formatNaira(loan - programme.maxLoan)} to your deposit or choose another loan.`
          : loan < programme.minLoan
            ? `${programme.shortName} loans start at ${formatNairaShort(programme.minLoan)}.`
            : '';

  return (
    <div className="h-calc h-calc--stacked">
      <form className="h-calc__form" onSubmit={(e) => e.preventDefault()}>
        <MoneyInput id="rp-price" label="Home price" value={price} onChange={setPrice} />
        <MoneyInput id="rp-deposit" label="Deposit" value={deposit} onChange={setDeposit} />
        <ProgrammeChoice name="rp-programme" value={programme} onChange={setProgramme} />
        <Select id="rp-years" name="years" label="Repayment period" value={term} onChange={(e) => setYears(Number(e.target.value))}>
          {[5, 10, 15, 20, 25, 30].filter((y) => y <= programme.maxYears).map((y) => (
            <option key={y} value={y}>{y} years</option>
          ))}
        </Select>
      </form>
      <div className="h-calc__result">
        <div className={problem ? 'h-answer h-answer--quiet' : 'h-answer'} aria-live="polite">
          {problem ? (
            <p>{problem}</p>
          ) : (
            <>
              <p>{assumed ? `Monthly repayment with the smallest deposit, ${formatNaira(minDeposit)}` : 'Your monthly repayment'}</p>
              <p className="h-answer__figure" key={monthly}>{formatNaira(monthly)}</p>
              <RepaymentSplit loan={loan} interest={repaymentTotals(loan, programme.annualRate, term).interest} />
              <Lines lines={[['Home price', formatNaira(homePrice)], [assumed ? 'Deposit (smallest allowed)' : 'Deposit', formatNaira(paid)], ...loanLines(loan, programme.annualRate, term).filter(([l]) => l !== 'Monthly repayment')]} />
            </>
          )}
        </div>
        <p className="h-note">This is an estimate, not a loan approval. Legal, valuation and insurance fees are not included.{programme.depositBasis === 'assumed' && ` ${programme.shortName} does not state a deposit, so HMIP uses ${programme.minDepositShare * 100}%.`}</p>
      </div>
    </div>
  );
}
