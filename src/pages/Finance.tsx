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
    <section key="repay" id="repayment" aria-labelledby="repay-title">
      <h2 id="repay-title">Monthly repayment on a home</h2>
      <p>Enter a home price to see what a loan on it costs each month and in total.</p>
      <RepaymentCalculator key={price} initialPrice={price} />
      <p><a className="nds-link" href="/homes?transaction=For+sale">Find homes for sale</a></p>
    </section>
  );
  const afford = (
    <section key="afford" id="afford" aria-labelledby="afford-title">
      <h2 id="afford-title">How much you can afford</h2>
      <p>Enter your income and savings to see the home price and loan you could aim for.</p>
      <AffordabilityFinder idPrefix="finance" />
    </section>
  );
  const loans = (
    <section key="loans" id="loans" aria-labelledby="loans-title">
      <h2 id="loans-title">Where to get a home loan</h2>
      <p>These are the two home loan programmes HMIP compares. Apply through the lender. HMIP does not take applications.</p>
      <LoanTable />
      <p><a className="nds-link" href="/resources/apply-for-an-nhf-mortgage">How to apply for an NHF mortgage</a></p>
      <p><a className="nds-link" href="/directory?category=Mortgage+lenders">Mortgage lenders in the directory</a></p>
    </section>
  );

  return (
    <div className="h-page nds-container">
      <h1>Housing finance</h1>
      <p className="h-lead">Work out what you can afford, what a loan costs each month, and where to get one.</p>
      {/* Arriving from a property puts its repayment first. */}
      {price ? [repayment, afford, loans] : [afford, repayment, loans]}
    </div>
  );
}
