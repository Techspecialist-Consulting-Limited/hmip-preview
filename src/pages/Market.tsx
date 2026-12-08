import { indicators } from '../data/statistics';
import { usePageTitle } from '../ui/hooks';
import { IndicatorTable } from '../ui/IndicatorTable';
import { Photo } from '../ui/Photo';

export function Market() {
  usePageTitle('Housing market');
  const groups = [...new Set(indicators.map((i) => i.group))];
  return (
    <div className="h-page nds-container">
      <h1>Housing market</h1>
      <p className="h-lead">The latest available figures on housing need, urban growth and living conditions in Nigeria.</p>
      <div className="h-split h-split--top">
        <div>
          {groups.map((group) => (
            <IndicatorTable key={group} caption={group} rows={indicators.filter((i) => i.group === group)} />
          ))}
          <p className="h-note">
            Figures from different sources and years use different methods, so compare them with care.
          </p>
        </div>
        <Photo name="abakaliki" />
      </div>
      <p>
        <a className="nds-link" href="/resources">Read the research</a>
      </p>
    </div>
  );
}
