import { loanProgrammes } from '../data/loanProgrammes';
import { formatNairaShort } from '../domain/format';

export function LoanTable() {
  return (
    <>
      <div className="h-table-wrap" role="region" aria-label="Loan comparison table" tabIndex={0}>
        <table className="h-table">
          <thead>
            <tr>
              <th scope="col">Home loan</th>
              <th scope="col">Yearly interest</th>
              <th scope="col">Loan amount</th>
              <th scope="col">Repayment period</th>
              <th scope="col">Minimum deposit</th>
              <th scope="col">How to apply</th>
            </tr>
          </thead>
          <tbody>
            {loanProgrammes.map((p) => (
              <tr key={p.id}>
                <th scope="row">
                  {p.name}
                  <span className="h-muted">{p.provider}</span>
                  <details className="h-fold">
                    <summary>Who can apply</summary>
                    <p>{p.whoCanApply}</p>
                  </details>
                </th>
                <td data-label="Yearly interest">{+(p.annualRate * 100).toFixed(2)}%</td>
                <td data-label="Loan amount">
                  {p.minLoan ? `${formatNairaShort(p.minLoan)} to ${formatNairaShort(p.maxLoan)}` : `Up to ${formatNairaShort(p.maxLoan)}`}
                </td>
                <td data-label="Repayment period">Up to {p.maxYears} years</td>
                <td data-label="Minimum deposit">
                  {p.depositBasis === 'published' ? `${p.minDepositShare * 100}%` : 'Not stated by the lender'}
                  {p.depositBasis === 'assumed' && <span className="h-muted">HMIP calculators use {p.minDepositShare * 100}%.</span>}
                </td>
                <td data-label="How to apply">
                  <details className="h-fold">
                    <summary>Application steps</summary>
                    <p>{p.howToApply}</p>
                  </details>
                  <span className="h-muted"><a className="nds-link" href={p.applyUrl} target="_blank" rel="noreferrer">Lender’s page</a></span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="h-note">
        Sources:{' '}
        {loanProgrammes.flatMap((p) => p.sources).map((s, i) => (
          <span key={s.url}>
            {i > 0 && '; '}
            <a className="nds-link" href={s.url} target="_blank" rel="noreferrer">{s.label}</a>
          </span>
        ))}
        . Checked December 2026. HMIP does not take loan applications. Your lender decides whether to approve a loan.
      </p>
    </>
  );
}
