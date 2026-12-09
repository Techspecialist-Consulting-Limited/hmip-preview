import { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router';

export interface TabDef { id: string; label: string }

/**
 * Views of one dataset, as links so each has an address. The marker slides to the current view and the
 * shared choices (measure, states, sort) travel with the link.
 */
export function DatasetTabs({ tabs, current, hrefFor }: { tabs: TabDef[]; current: string; hrefFor: (id: string) => string }) {
  const root = useRef<HTMLUListElement>(null);
  const [mark, setMark] = useState<{ x: number; w: number }>();
  useLayoutEffect(() => {
    const on = root.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (on) setMark({ x: on.offsetLeft, w: on.offsetWidth });
  }, [current]);
  return (
    <nav className="h-dtabs" aria-label="Views of this dataset">
      <ul ref={root}>
        {tabs.map((t) => (
          <li key={t.id}><Link to={hrefFor(t.id)} replace aria-current={t.id === current ? 'page' : undefined}>{t.label}</Link></li>
        ))}
        {mark && <span className="h-dtabs__mark" aria-hidden="true" style={{ width: mark.w, transform: `translateX(${mark.x}px)` }} />}
      </ul>
    </nav>
  );
}
