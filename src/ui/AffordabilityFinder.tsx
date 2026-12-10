import { Select } from './Select';
import { Button } from '@nigerian-design-system/react';
import { useState } from 'react';
import { loanProgrammes } from '../data/loanProgrammes';
import { formatNaira, formatNairaShort, parseAmount } from '../domain/format';
import { HOMES } from '../domain/listing';
import { affordability, repaymentTotals } from '../domain/loans';
import { listingService } from '../services/listingService';
import { useAsync } from './hooks';
import { MoneyInput } from './MoneyInput';
import { Lines } from './Lines';
import { ProgrammeChoice } from './ProgrammeChoice';

const EXAMPLE = { income: '500,000', savings: '5,000,000' };

/**
 * Borrowing capacity from income; affordability only once savings are known.
 * With `example`, it opens on a worked example, named as one until the figures change.
 */
export function AffordabilityFinder({ idPrefix, example }: { idPrefix: string; example?: boolean }) {
  const [income, setIncome] = useState(example ? EXAMPLE.income : '');
  const [savings, setSavings] = useState(example ? EXAMPLE.savings : '');
  const isExample = example && income === EXAMPLE.income && savings === EXAMPLE.savings;
  const [programme, setProgramme] = useState(loanProgrammes[0]!);
  const [years, setYears] = useState(30);

  const monthlyIncome = parseAmount(income);
  const term = Math.min(years, programme.maxYears);
  const r = affordability(monthlyIncome, programme, parseAmount(savings), term);
  const own = r.withSavings;
  const canBorrow = monthlyIncome > 0 && r.status === 'ok';
  // Count against what the person can pay, or else against the price the full loan reaches.
  const maxPrice = !canBorrow ? 0 : Math.floor(own ? (own.status === 'ok' ? own.price : 0) : r.reachPrice);
  const matches = useAsync(
    async () => (maxPrice ? (await listingService.search({ maxPrice, transaction: 'For sale', type: HOMES })).length : 0),
    String(maxPrice),
  );
  const homes = matches?.data ?? 0;

  return (
    <div className="h-calc">
      <form className="h-calc__form" onSubmit={(e) => e.preventDefault()}>
        <MoneyInput id={`${idPrefix}-income`} label="Monthly income" value={income} onChange={setIncome} />
        <MoneyInput id={`${idPrefix}-savings`} label="Amount saved for a deposit" value={savings} onChange={setSavings} />
        <ProgrammeChoice name={`${idPrefix}-programme`} value={programme} onChange={setProgramme} />
        <Select id={`${idPrefix}-years`} name="years" label="Repayment period" value={term} onChange={(e) => setYears(Number(e.target.value))}>
          {[5, 10, 15, 20, 25, 30].filter((y) => y <= programme.maxYears).map((y) => (
            <option key={y} value={y}>{y} years</option>
          ))}
        </Select>
      </form>

      <div className="h-calc__result">
        <div className={canBorrow && (!own || own.status === 'ok') ? 'h-answer' : 'h-answer h-answer--quiet'} aria-live="polite">
          {!monthlyIncome ? (
            <p>Your home budget will appear here.</p>
          ) : !canBorrow ? (
            <p>
              {programme.shortName} loans start at {formatNairaShort(programme.minLoan)}, which needs a higher monthly income.
              Try another home loan.
            </p>
          ) : !own ? (
            <>
              <p>Largest loan you could get</p>
              <p className="h-answer__figure" key={r.borrow}>{formatNairaShort(r.borrow)}</p>
              <Lines lines={[
                ['Home budget with this loan', formatNaira(r.reachPrice)],
                ['Deposit needed', formatNaira(r.reachDeposit)],
                ['Monthly repayment', formatNaira(repaymentTotals(r.borrow, programme.annualRate, r.term).monthly)],
                ['Interest and period', `${+(programme.annualRate * 100).toFixed(2)}% a year, ${r.term} years`],
              ]} />
              <p>Enter the amount you have saved to see your home budget.</p>
            </>
          ) : own.status === 'deposit-too-small' ? (
            <p>
              {programme.shortName} needs a deposit of at least {formatNaira(Math.ceil(own.smallestDeposit))} for its smallest
              loan.
            </p>
          ) : (
            <>
              <p>{isExample ? `Example: home budget on ₦${EXAMPLE.income} a month with ₦${EXAMPLE.savings} saved` : 'Estimated home budget'}</p>
              <p className="h-answer__figure" key={own.price}>{formatNairaShort(own.price)}</p>
              <Lines lines={[
                ['Loan amount', formatNaira(own.loan)],
                ['Deposit', formatNaira(own.price - own.loan)],
                ['Monthly repayment', formatNaira(repaymentTotals(own.loan, programme.annualRate, r.term).monthly)],
                ['Interest and period', `${+(programme.annualRate * 100).toFixed(2)}% a year, ${r.term} years`],
              ]} />
              {own.shortfall >= 1 && (
                <p>
                  Your savings are {formatNaira(Math.ceil(own.shortfall))} short of the deposit needed to borrow your full {formatNairaShort(r.borrow)}.
                </p>
              )}
            </>
          )}
          {maxPrice > 0 && matches && (
            homes > 0 ? (
              <Button variant="tertiary" href={`/homes?transaction=For+sale&type=${HOMES}&maxPrice=${maxPrice}`}>
                See {homes} {homes === 1 ? 'home' : 'homes'} up to {formatNairaShort(maxPrice)}
              </Button>
            ) : (
              <p>No homes are listed up to {formatNairaShort(maxPrice)} at the moment.</p>
            )
          )}
        </div>
        <p className="h-note">
          This is an estimate, not a loan approval. It assumes repayments of up to one third of your income over {term} years
          and a deposit of at least {programme.minDepositShare * 100}%
          {programme.depositBasis === 'assumed' ? ` (${programme.shortName} does not state a deposit, so HMIP uses ${programme.minDepositShare * 100}%)` : ''}.
          Fees are not included. Your lender decides how much you can borrow. Your age may shorten the repayment period.
        </p>
      </div>
    </div>
  );
}
