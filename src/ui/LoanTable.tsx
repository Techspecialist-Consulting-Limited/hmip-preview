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
              <th scope="col">You can borrow</th>
              <th scope="col">Repayment period</th>
              <th scope="col">Smallest deposit</th>
            </tr>
          </thead>
          <tbody>
            {loanProgrammes.map((p) => (
              <tr key={p.id}>
                <th scope="row">
                  {p.name}
                  <span className="h-muted">{p.whoCanApply}</span>
                </th>
                <td data-label="Yearly interest">{+(p.annualRate * 100).toFixed(2)}%</td>
                <td data-label="You can borrow">
                  {p.minLoan ? `${formatNairaShort(p.minLoan)} to ${formatNairaShort(p.maxLoan)}` : `Up to ${formatNairaShort(p.maxLoan)}`}
                </td>
                <td data-label="Repayment period">Up to {p.maxYears} years</td>
                <td data-label="Smallest deposit">{p.minDepositShare * 100}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="h-note">
        Sources:{' '}
        {loanProgrammes.map((p, i) => (
          <span key={p.id}>
            {i > 0 && '; '}
            <a className="nds-link" href={p.source.url} target="_blank" rel="noreferrer">{p.source.label}</a>
          </span>
        ))}
        . Checked December 2026. Confirm the terms with your lender.
      </p>
    </>
  );
}
