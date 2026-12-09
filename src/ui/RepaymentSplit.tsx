import { formatNaira } from '../domain/format';

/** How the total repayment divides between the amount borrowed and interest. */
export function RepaymentSplit({ loan, interest }: { loan: number; interest: number }) {
  const total = loan + interest;
  const share = total > 0 ? interest / total : 0;
  return (
    <div className="h-rsplit">
      <div className="h-rsplit__bar" role="img" aria-label={`Of every ${formatNaira(100)} you repay, ${formatNaira(Math.round((1 - share) * 100))} is the amount borrowed and ${formatNaira(Math.round(share * 100))} is interest.`}>
        <span className="h-rsplit__interest" style={{ transform: `scaleX(${share})` }} />
      </div>
      <p className="h-rsplit__key"><span>Amount borrowed {Math.round((1 - share) * 100)}%</span><span>Interest {Math.round(share * 100)}%</span></p>
    </div>
  );
}
