import { Link } from 'react-router';
import { pluralOf, type Coverage } from '../../domain/explore';

/** Who reported what, for one measure: a number, none, or no figure. A missing figure is never drawn as zero. */
export function CoverageBar({ coverage: c, measure, placeLabel, details }: { coverage: Coverage; measure: string; placeLabel: string; details?: string }) {
  const plural = pluralOf(placeLabel);
  const parts = [
    { key: 'reported', label: 'Reported a number', n: c.reported },
    { key: 'none', label: 'Reported none', n: c.none },
    { key: 'missing', label: 'No figure provided', n: c.notAvailable },
  ];
  return (
    <div className="h-cov">
      <h3>{measure}</h3>
      <div className="h-cov__bar" role="img" aria-label={`${parts.map((p) => `${p.n} ${plural} ${p.label.toLowerCase()}`).join(', ')}.`}>
        {parts.filter((p) => p.n).map((p) => <span key={p.key} className={`h-cov__${p.key}`} style={{ flexGrow: p.n }} />)}
      </div>
      <ul className="h-cov__key">
        {parts.map((p) => <li key={p.key}><span className={`h-cov__dot h-cov__${p.key}`} aria-hidden="true" /><strong>{p.n}</strong> {p.label}</li>)}
      </ul>
      {details && <Link className="nds-link" to={details}>View reporting details</Link>}
    </div>
  );
}
