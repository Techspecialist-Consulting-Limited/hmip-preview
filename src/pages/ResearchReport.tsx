import { Button } from '@nigerian-design-system/react';
import { Link, useParams } from 'react-router';
import { REPORTS } from '../data/reports';
import { formatMeasure, ranked, resolve, rowsFor, summarise } from '../domain/tables';
import { dataService } from '../services/dataService';
import { useAsync, usePageTitle } from '../ui/hooks';
import { TableExplorer } from '../ui/TableExplorer';
import { NotFound } from './NotFound';
import { PageHero } from '../ui/PageHero';

/** A research report built from a dataset: findings and the interactive chart read the same records. */
export function ResearchReport() {
  const report = REPORTS.find((r) => r.id === useParams().id);
  const loaded = useAsync(() => dataService.table(report?.datasetId ?? ''), `report-${report?.id}`);
  usePageTitle(report?.title ?? 'Report not found');
  if (!report) return <NotFound />;
  const d = loaded?.data;
  if (!d) return <div className="h-pending" aria-busy="true" />;

  const m = (key: string) => d.measures.find((x) => x.key === key)!;
  const stats = (key: string) => {
    const rows = rowsFor(d, resolve(d, { measure: key }));
    const top = ranked(rows);
    const sum = summarise(rows);
    const share = top.slice(0, 3).reduce((n, r) => n + r.cell.value!, 0) / sum.total;
    return { top, sum, share: Math.round(share * 100) };
  };
  const done = stats('completed');
  const building = stats('underConstruction');
  const fig = (v: number) => formatMeasure(v, m('completed'));
  const names = (rows: ReturnType<typeof ranked>, n: number) => rows.slice(0, n).map((r) => `${r.place} (${fig(r.cell.value!)})`).join(', ');
  const note = (place: string) => d.records.find((r) => r.place === place);

  return (
    <>
    <PageHero title={report.title} lead={report.summary} />
    <article className="h-body nds-container h-prose h-report">
      <p><Link className="nds-link" to="/resources">Resources</Link></p>

      <section aria-labelledby="context">
        <h2 id="context">Research context</h2>
        <p>
          State housing corporations build and sell homes for their state governments. At its 2024 World Habitat Day press
          conference, the Association of Housing Corporations of Nigeria collected what each corporation reported. This report
          reads those figures.
        </p>
        <p><strong>Where it applies:</strong> {d.coverage} <strong>Period:</strong> 2024.</p>
      </section>

      <section aria-labelledby="key">
        <h2 id="key">Key findings</h2>
        <ul>
          <li>{done.sum.reported} states reported {done.sum.total.toLocaleString('en-NG')} homes completed in 2024.</li>
          <li>{building.sum.reported} states reported {building.sum.total.toLocaleString('en-NG')} homes under construction.</li>
          <li>The largest completed totals were {names(done.top, 3)}. Together they are {done.share}% of homes completed.</li>
          <li>The largest totals under construction were {names(building.top, 3)}. Together they are {building.share}% of the total.</li>
          <li>{done.sum.none} states reported none completed and {done.sum.notAvailable} gave no figure.</li>
        </ul>
      </section>

      <section aria-labelledby="explore">
        <h2 id="explore">Explore the figures</h2>
        <TableExplorer dataset={d} />
      </section>

      <section aria-labelledby="analysis">
        <h2 id="analysis">How the states’ records differ</h2>
        <p>The figures are not all counted the same way. The workbook’s detailed sheet explains some of the differences.</p>
        <ul>
          <li>
            <strong>Lagos.</strong> {note('Lagos')?.detail?.underConstruction ? `The detailed record says: “${note('Lagos')!.detail!.underConstruction}”. ` : ''}
            The homes are built with partners and joint venture developers, so the figures include their work.
          </li>
          <li>
            <strong>Ogun.</strong> The figures add together two bodies. Completed: 43 by one and 94 by the other. Under
            construction: 42 and 56.
          </li>
          <li>
            <strong>Kano.</strong> The record for homes under construction says: “{note('Kano')?.detail?.underConstruction}”.
            It is not clear that these are new homes.
          </li>
        </ul>
        <p>
          Many states also say a state ministry or another agency is building homes. Those homes are not in these figures, and
          HMIP has not added them. Read each state’s note in the table above.
        </p>
      </section>

      <section aria-labelledby="source">
        <h2 id="source">Source data</h2>
        <p>
          <Link to={`/market/data-bank/${d.id}`}>{d.title}</Link>, from {d.source.organisation}. Original title:{' '}
          {d.originalTitle}.
        </p>
        <div className="h-actions-row">
          {d.files.map((f) => <Button key={f.href} variant="outline" href={f.href} download>Download {f.label.toLowerCase()} ({f.format})</Button>)}
        </div>
      </section>

      <section aria-labelledby="method">
        <h2 id="method">Methodology</h2>
        <ul>{d.methodology.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section aria-labelledby="limits">
        <h2 id="limits">Limitations</h2>
        <ul>{d.limitations.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section aria-labelledby="more">
        <h2 id="more">Related</h2>
        <ul className="h-links">
          <li><Link to="/market/data-bank/household-housing">Household housing by zone, 2023/24</Link><p>Home ownership and renting across the six zones.</p></li>
          <li><Link to="/market/data-bank/housing-deficit">Nigeria housing deficit estimate</Link><p>The national estimate of homes Nigeria lacks.</p></li>
        </ul>
      </section>
    </article>
    </>
  );
}
