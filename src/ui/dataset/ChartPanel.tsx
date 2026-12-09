import { useEffect, useRef, useState, type ReactNode } from 'react';

interface Props {
  title: string;
  /** What is shown, in one line: period, how many, and on what basis. */
  meta: ReactNode;
  controls?: ReactNode;
  /** The chart. It is drawn again, larger, in the expanded view. */
  children: (expanded: boolean) => ReactNode;
  /** The limit on what the figures cover, kept next to them. */
  /** Actions that belong under the chart, such as showing more places. */
  footer?: ReactNode;
  scope?: ReactNode;
  source: ReactNode;
}

/** A framed chart: heading, controls, the chart, its scope and source, and a larger view. */
export function ChartPanel({ title, meta, controls, children, footer, scope, source }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  // The larger chart is drawn only while it is open, so the page holds one chart at a time.
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const d = dialog.current;
    const close = (e: MouseEvent) => e.target === d && d?.close();
    d?.addEventListener('click', close);
    return () => d?.removeEventListener('click', close);
  }, []);
  return (
    <section className="h-panel h-cpanel" aria-label={title}>
      <header className="h-cpanel__head">
        <div>
          <h2>{title}</h2>
          <p className="h-cpanel__meta" role="status">{meta}</p>
        </div>
        <button type="button" className="h-iconbtn" onClick={() => { setOpen(true); requestAnimationFrame(() => dialog.current?.showModal()); }}>
          <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M2 6V2h4M14 6V2h-4M2 10v4h4M14 10v4h-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Expand chart
        </button>
      </header>
      {controls && <div className="h-cpanel__controls">{controls}</div>}
      {children(false)}
      {footer && <div className="h-cpanel__footer">{footer}</div>}
      {scope && <p className="h-cpanel__scope">{scope}</p>}
      <div className="h-cpanel__source">{source}</div>
      <dialog ref={dialog} className="h-expanded" aria-label={`${title}, expanded`} onClose={() => setOpen(false)}>
        <div className="h-expanded__bar">
          <h2>{title}</h2>
          <button type="button" className="h-iconbtn" onClick={() => dialog.current?.close()}>Close</button>
        </div>
        <p className="h-cpanel__meta">{meta}</p>
        {open && children(true)}
        <div className="h-cpanel__source">{source}</div>
      </dialog>
    </section>
  );
}
