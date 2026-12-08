import { Button } from '@nigerian-design-system/react';
import { useState } from 'react';
import { loanProgrammes } from '../data/loanProgrammes';
import { formatNaira, formatNairaShort, parseAmount } from '../domain/format';
import { HOMES } from '../domain/listing';
import { affordability } from '../domain/loans';
import { listingService } from '../services/listingService';
import { useAsync } from './hooks';
import { MoneyInput } from './MoneyInput';
import { ProgrammeChoice } from './ProgrammeChoice';

/** Borrowing capacity from income; affordability only once savings are known. */
export function AffordabilityFinder({ idPrefix }: { idPrefix: string }) {
  const [income, setIncome] = useState('');
  const [savings, setSavings] = useState('');
  const [programme, setProgramme] = useState(loanProgrammes[0]!);

  const monthlyIncome = parseAmount(income);
  const r = affordability(monthlyIncome, programme, parseAmount(savings));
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
              <p className="h-answer__figure">{formatNairaShort(r.borrow)}</p>
              <dl className="h-answer__lines">
                <div><dt>Monthly repayment</dt><dd>{formatNaira(r.monthlyAtBorrow)}</dd></div>
                <div><dt>To buy at {formatNairaShort(r.reachPrice)}, you need a deposit of</dt><dd>{formatNaira(r.reachDeposit)}</dd></div>
              </dl>
              <p>Add your savings to see what you can afford now.</p>
            </>
          ) : own.status === 'deposit-too-small' ? (
            <p>
              {programme.shortName} needs a deposit of at least {formatNaira(Math.ceil(own.smallestDeposit))} for its smallest
              loan.
            </p>
          ) : (
            <>
              <p>With your savings, you can afford up to</p>
              <p className="h-answer__figure">{formatNairaShort(own.price)}</p>
              <dl className="h-answer__lines">
                <div><dt>Loan</dt><dd>{formatNaira(own.loan)}</dd></div>
                <div><dt>Your deposit</dt><dd>{formatNaira(own.price - own.loan)}</dd></div>
                <div><dt>Monthly repayment</dt><dd>{formatNaira(own.monthly)}</dd></div>
              </dl>
              {own.shortfall >= 1 && (
                <p>
                  Save {formatNaira(Math.ceil(own.shortfall))} more to borrow your full {formatNairaShort(r.borrow)}.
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
          This is an estimate. It assumes repayments of up to one third of your income over {programme.maxYears} years,
          and a deposit of at least {programme.minDepositShare * 100}%. Fees are not included. Your lender decides how much
          you can borrow. Your age may shorten the repayment period.
        </p>
      </div>
    </div>
  );
}
