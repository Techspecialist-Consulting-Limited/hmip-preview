import { useSearchParams } from 'react-router';
import { AffordabilityFinder } from '../ui/AffordabilityFinder';
import { usePageTitle } from '../ui/hooks';
import { LoanTable } from '../ui/LoanTable';
import { RepaymentCalculator } from '../ui/RepaymentCalculator';

export function Finance() {
  usePageTitle('Housing finance');
  const [params] = useSearchParams();
  const price = Number(params.get('price')) || 0;

  const repayment = (
    <section key="repay" aria-labelledby="repay-title">
      <h2 id="repay-title">Monthly repayment</h2>
      <RepaymentCalculator key={price} initialPrice={price} />
    </section>
  );
  const afford = (
    <section key="afford" aria-labelledby="afford-title">
      <h2 id="afford-title">What you can afford</h2>
      <AffordabilityFinder idPrefix="finance" />
    </section>
  );
  const loans = (
    <section key="loans" id="loans" aria-labelledby="loans-title">
      <h2 id="loans-title">Compare home loans</h2>
      <LoanTable />
      <p><a className="nds-link" href="/resources/apply-for-an-nhf-mortgage">How to apply for an NHF mortgage</a></p>
    </section>
  );

  return (
    <div className="h-page nds-container">
      <h1>Housing finance</h1>
      {/* Arriving from a property puts its repayment first. */}
      {price ? [repayment, afford, loans] : [afford, loans, repayment]}
    </div>
  );
}
