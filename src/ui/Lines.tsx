import { formatNaira } from '../domain/format';
import { repaymentTotals } from '../domain/loans';

export type Line = [label: string, value: string];

/** Result lines shared by the calculators. Only the lines for the chosen calculation are passed in. */
export function Lines({ lines }: { lines: Line[] }) {
  return (
    <dl className="h-answer__lines">
      {lines.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

export const loanLines = (loan: number, rate: number, years: number): Line[] => {
  const t = repaymentTotals(loan, rate, years);
  return [
    ['Loan amount', formatNaira(loan)],
    ['Monthly repayment', formatNaira(t.monthly)],
    ['Yearly interest', `${+(rate * 100).toFixed(2)}%`],
    ['Repayment period', `${years} years`],
    ['Total interest', formatNaira(t.interest)],
    ['Total repayment', formatNaira(t.total)],
  ];
};
