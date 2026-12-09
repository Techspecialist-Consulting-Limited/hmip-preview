import { useMemo, useState } from 'react';
import { Select } from '../Select';
import { pluralOf, STATUS_LABEL, sortRows, statusText, viewCsv, type PlaceRow } from '../../domain/explore';
import type { CellStatus, TableDataset } from '../../domain/tables';
import { downloadCsv } from '../data';

const PAGE = 12;

interface Props {
  dataset: TableDataset;
  rows: PlaceRow[];
  keys: string[];
  period: string;
  group?: string;
  sort: string;
  onSort: (key: string) => void;
}

/** Every place, every measure, with the status of each figure and the source's notes. Searchable and sortable. */
export function RecordTable({ dataset: d, rows, keys, period, group, sort, onSort }: Props) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState<'' | CellStatus>('');
  const [statusKey, setStatusKey] = useState(keys[0]!);
  const [page, setPage] = useState(0);
  const measures = d.measures.filter((m) => keys.includes(m.key));

  const found = useMemo(() => {
    const filtered = rows.filter((r) => r.place.toLowerCase().includes(q.trim().toLowerCase()) && (!status || r.cells[statusKey]?.status === status));
    return sortRows(filtered, sort, keys);
  }, [rows, q, status, statusKey, sort, keys]);
  const pages = Math.max(1, Math.ceil(found.length / PAGE));
  const at = Math.min(page, pages - 1);
  const visible = found.slice(at * PAGE, at * PAGE + PAGE);
  const aria = (key: string) => (sort === key ? 'descending' : undefined);

  const sortButton = (key: string, label: string) => (
    <button type="button" className="h-sortbtn" onClick={() => { onSort(key); setPage(0); }} aria-label={`${label}, sort ${key === 'name' ? 'A to Z' : 'largest first'}`}>
      {label}<span aria-hidden="true">{sort === key ? (key === 'name' ? ' ↑' : ' ↓') : ''}</span>
    </button>
  );

  return (
    <section className="h-panel h-rtable" aria-label="Data table">
      <div className="h-rtable__tools">
        <label className="h-rtable__search">
          <span>Search {pluralOf(d.placeLabel)}</span>
          <input type="search" value={q} onChange={(e) => { setQ(e.target.value); setPage(0); }} autoComplete="off" />
        </label>
        {measures.length > 1 && (
          <Select id="status-measure" name="status-measure" label="Check reporting for" value={statusKey} onChange={(e) => { setStatusKey(e.target.value); setPage(0); }}>
            {measures.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </Select>
        )}
        <Select id="status" name="status" label="Reporting status" value={status} onChange={(e) => { setStatus(e.target.value as '' | CellStatus); setPage(0); }}>
          <option value="">All</option>
          {(Object.keys(STATUS_LABEL) as CellStatus[]).map((k) => <option key={k} value={k}>{STATUS_LABEL[k]}</option>)}
        </Select>
        <button type="button" className="h-btn h-btn--outline h-btn--small" onClick={() => downloadCsv(`hmip-${d.id}-table`, viewCsv(d, { period, group }, found, keys))}>
          Download these rows (CSV)
        </button>
      </div>
      <p className="h-rtable__count" role="status">
        {found.length === rows.length ? `All ${found.length} ${pluralOf(d.placeLabel)}` : `${found.length} of ${rows.length} ${pluralOf(d.placeLabel)}`}. Showing {found.length ? at * PAGE + 1 : 0} to {Math.min(found.length, (at + 1) * PAGE)}.
      </p>
      <div className="h-table-wrap" role="region" aria-label="Data table, scrolls sideways on small screens" tabIndex={0}>
        <table className="h-table h-table--records">
          <thead>
            <tr>
              <th scope="col" aria-sort={sort === 'name' ? 'ascending' : undefined}>{sortButton('name', d.placeLabel)}</th>
              {measures.map((m) => <th key={m.key} scope="col" aria-sort={aria(m.key)} className="h-num">{sortButton(m.key, m.label)}</th>)}
              <th scope="col">Source note</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((r) => (
              <tr key={r.place}>
                <th scope="row">{r.place}</th>
                {measures.map((m) => (
                  <td key={m.key} data-label={m.label} className={`h-num h-status--${r.cells[m.key]?.status}`}>{statusText(r.cells[m.key], m)}</td>
                ))}
                <td data-label="Source note">
                  {r.note || r.detail ? (
                    <details className="h-fold">
                      <summary>View note</summary>
                      {measures.map((m) => r.detail?.[m.key] && <p key={m.key}><strong>{m.label}.</strong> {r.detail[m.key]}</p>)}
                      {r.note && <p>{r.note}</p>}
                    </details>
                  ) : <span className="h-muted">None</span>}
                </td>
              </tr>
            ))}
            {!visible.length && <tr><td colSpan={measures.length + 2}>No {d.placeLabel.toLowerCase()} matches. Try another word or status.</td></tr>}
          </tbody>
        </table>
      </div>
      {d.outside?.map((o) => <p key={o.place} className="h-rtable__outside"><strong>{o.place}.</strong> {o.text}</p>)}
      {pages > 1 && (
        <nav className="h-pager" aria-label="Table pages">
          <button type="button" className="h-btn h-btn--outline h-btn--small" disabled={at === 0} onClick={() => setPage(at - 1)}>Previous</button>
          <span>Page {at + 1} of {pages}</span>
          <button type="button" className="h-btn h-btn--outline h-btn--small" disabled={at >= pages - 1} onClick={() => setPage(at + 1)}>Next</button>
        </nav>
      )}
    </section>
  );
}
