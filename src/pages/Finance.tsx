import { useSearchParams } from 'react-router';
import { AffordabilityFinder } from '../ui/AffordabilityFinder';
import { usePageTitle } from '../ui/hooks';
import { PageHero } from '../ui/PageHero';
import { LoanTable } from '../ui/LoanTable';
import { RepaymentCalculator } from '../ui/RepaymentCalculator';

export function Finance() {
  usePageTitle('Plan your home purchase');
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
      <h2 id="afford-title">How much can you afford to spend on a home?</h2>
      <p>Enter your monthly income and savings to estimate your home budget.</p>
      <AffordabilityFinder idPrefix="finance" example />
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
    <>
      <PageHero
        title="Plan your home purchase"
        lead="Find out how much you can afford, estimate your monthly repayments and explore home loans."
        actions={
          <>
            <a className="h-btn h-btn--light" href="#afford">Check what you can afford</a>
            <a href="#repayment">Estimate repayments</a>
            <a href="#loans">Compare home loans</a>
          </>
        }
      />
      <div className="h-body nds-container h-finance">
        {/* Arriving from a property puts its repayment first. */}
        {price ? [repayment, afford, loans] : [afford, repayment, loans]}
      </div>
    </>
  );
}
