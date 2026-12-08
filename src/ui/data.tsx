import type { Indicator, Observation } from '../domain/indicators';

/** Year and publisher, shown with every published figure. */
export function SourceLine({ indicator, period }: { indicator: Indicator; period: Observation['period'] }) {
  return (
    <p className="h-source">
      {period}, <a href={indicator.source.url} target="_blank" rel="noreferrer">{indicator.source.organisation}</a>
    </p>
  );
}

export function downloadCsv(name: string, csv: string) {
  // The byte order mark lets spreadsheets read the file as UTF-8.
  const url = URL.createObjectURL(new Blob(['﻿', csv], { type: 'text/csv;charset=utf-8' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `${name}.csv` });
  link.click();
  URL.revokeObjectURL(url);
}
