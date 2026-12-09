import { Button, Select } from '@nigerian-design-system/react';
import { useState } from 'react';
import { loanProgrammes } from '../data/loanProgrammes';
import { formatNaira, formatNairaShort, parseAmount } from '../domain/format';
import { HOMES } from '../domain/listing';
import { affordability } from '../domain/loans';
import { listingService } from '../services/listingService';
import { useAsync } from './hooks';
import { MoneyInput } from './MoneyInput';
import { Lines, loanLines } from './Lines';
import { ProgrammeChoice } from './ProgrammeChoice';

/** Borrowing capacity from income; affordability only once savings are known. */
export function AffordabilityFinder({ idPrefix }: { idPrefix: string }) {
  const [income, setIncome] = useState('');
  const [savings, setSavings] = useState('');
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
        <MoneyInput id={`${idPrefix}-savings`} label="Savings for a deposit" value={savings} onChange={setSavings} />
        <ProgrammeChoice name={`${idPrefix}-programme`} value={programme} onChange={setProgramme} />
        <Select id={`${idPrefix}-years`} name="years" label="Repayment period" value={term} onChange={(e) => setYears(Number(e.target.value))}>
          {[5, 10, 15, 20, 25, 30].filter((y) => y <= programme.maxYears).map((y) => (
            <option key={y} value={y}>{y} years</option>
          ))}
        </Select>
      </form>

      <div className="h-calc__result">
        <div className="h-answer" aria-live="polite">
          {!monthlyIncome ? (
            <p>Enter your monthly income to see what you could borrow.</p>
          ) : !canBorrow ? (
            <p>
              {programme.shortName} loans start at {formatNairaShort(programme.minLoan)}, which needs a higher monthly income.
              Try another home loan.
            </p>
          ) : !own ? (
            <>
              <p>You could borrow up to</p>
              <p className="h-answer__figure" key={r.borrow}>{formatNairaShort(r.borrow)}</p>
              <Lines lines={[
                ['Home price this reaches', formatNaira(r.reachPrice)],
                ['Deposit this needs', formatNaira(r.reachDeposit)],
                ...loanLines(r.borrow, programme.annualRate, r.term),
              ]} />
              <p>Add your savings to see what you can afford now.</p>
            </>
          ) : own.status === 'deposit-too-small' ? (
            <p>
              {programme.shortName} needs a deposit of at least {formatNaira(Math.ceil(own.smallestDeposit))} for its smallest
              loan.
            </p>
          ) : (
            <>
              <p>With your savings, you can afford a home up to</p>
              <p className="h-answer__figure" key={own.price}>{formatNairaShort(own.price)}</p>
              <Lines lines={[
                ['Your deposit', formatNaira(own.price - own.loan)],
                ['Deposit this price needs', formatNaira(Math.ceil(own.price * programme.minDepositShare))],
                ...loanLines(own.loan, programme.annualRate, r.term),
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
