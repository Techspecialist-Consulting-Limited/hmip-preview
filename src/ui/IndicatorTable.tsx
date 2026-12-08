import type { Indicator } from '../data/statistics';

export function IndicatorTable({ caption, rows, definitions }: { caption: string; rows: Indicator[]; definitions?: boolean }) {
  return (
    <table className="h-indicators">
      <caption>{caption}</caption>
      <thead className="nds-sr-only">
        <tr><th scope="col">Measure</th><th scope="col">Value</th><th scope="col">Year and source</th></tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id}>
            <th scope="row">
              {r.label}
              {definitions && <span className="h-indicators__definition">{r.definition}</span>}
            </th>
            <td className="h-indicators__value">{r.value}</td>
            <td className="h-indicators__source">
              {r.period}, <a href={r.source.url} target="_blank" rel="noreferrer">{r.source.label}</a>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
