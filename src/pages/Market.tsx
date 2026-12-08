import { indicators } from '../data/statistics';
import { usePageTitle } from '../ui/hooks';
import { IndicatorTable } from '../ui/IndicatorTable';

export function Market() {
  usePageTitle('Housing market');
  const groups = [...new Set(indicators.map((i) => i.group))];
  return (
    <div className="h-page nds-container">
      <h1>Housing market</h1>
      <p className="h-lead">Figures on housing need, population and living conditions in Nigeria, with the year and source of each.</p>
      <div className="h-data">
        {groups.map((group) => (
          <IndicatorTable key={group} caption={group} rows={indicators.filter((i) => i.group === group)} definitions />
        ))}
        <p className="h-note">
          World Bank figures are estimates. Figures from different years and sources are worked out differently, so compare them with care.
        </p>
      </div>
      <p>
        <a className="nds-link" href="/resources">Read the research</a>
      </p>
    </div>
  );
}
