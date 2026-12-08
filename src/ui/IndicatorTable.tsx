import { indicatorById } from '../data/market/indicators';
import { formatValue, latest } from '../domain/indicators';

/** The latest national value of each chosen figure, from the shared data. */
export function IndicatorTable({ caption, ids }: { caption: string; ids: string[] }) {
  return (
    <table className="h-indicators">
      <caption>{caption}</caption>
      <thead className="nds-sr-only">
        <tr><th scope="col">Measure</th><th scope="col">Value</th><th scope="col">Year and source</th></tr>
      </thead>
      <tbody>
        {ids.map((id) => {
          const indicator = indicatorById(id)!;
          const { value, period } = latest(indicator);
          return (
            <tr key={id}>
              <th scope="row">{indicator.name}</th>
              <td className="h-indicators__value">{formatValue(value, indicator.unit)}</td>
              <td className="h-indicators__source">
                {period}, <a href={indicator.source.url} target="_blank" rel="noreferrer">{indicator.source.organisation}</a>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
