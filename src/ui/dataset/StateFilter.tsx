import { useMemo, useState } from 'react';
import { usePopover } from './popover';

interface Props {
  label: string;
  options: string[];
  selected: string[];
  onChange: (next: string[]) => void;
  /** Shown on the button when nothing is chosen. */
  empty: string;
}

/** A searchable list for choosing several places. The chart changes as each is ticked. */
export function PlaceFilter({ label, options, selected, onChange, empty }: Props) {
  const { open, setOpen, root } = usePopover();
  const [q, setQ] = useState('');
  const shown = useMemo(() => options.filter((o) => o.toLowerCase().includes(q.trim().toLowerCase())), [options, q]);
  const summary = selected.length === 0 ? empty : selected.length <= 2 ? selected.join(', ') : `${selected.length} selected`;
  return (
    <div className="h-pf" ref={root}>
      <span className="h-pf__label" id={`pf-${label}`}>{label}</span>
      <button type="button" className="h-pf__button" aria-haspopup="dialog" aria-expanded={open} aria-labelledby={`pf-${label} pf-btn-${label}`} id={`pf-btn-${label}`} onClick={() => setOpen(!open)}>
        <span>{summary}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5 6 8.5 10 4.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div className="h-pf__panel" role="dialog" aria-label={label} hidden={!open}>
        <label className="h-pf__search">
          <span className="nds-sr-only">Search {label.toLowerCase()}</span>
          <input type="search" placeholder={`Search ${label.toLowerCase()}`} value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" />
        </label>
        <ul className="h-pf__list">
          {shown.map((o) => (
            <li key={o}>
              <label>
                <input type="checkbox" checked={selected.includes(o)} onChange={(e) => onChange(e.target.checked ? [...selected, o] : selected.filter((x) => x !== o))} />
                <span>{o}</span>
              </label>
            </li>
          ))}
          {!shown.length && <li className="h-pf__none">Nothing matches “{q}”.</li>}
        </ul>
        <div className="h-pf__foot">
          <span role="status">{selected.length ? `${selected.length} selected. The chart updates as you choose.` : 'The chart updates as you choose.'}</span>
          <button type="button" disabled={!selected.length} onClick={() => onChange([])}>Clear selection</button>
        </div>
      </div>
    </div>
  );
}
