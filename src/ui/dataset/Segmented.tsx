import { useLayoutEffect, useRef, useState } from 'react';

interface Props<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

/** A choice of one, with a marker that slides to the choice. Arrow keys move through it. */
export function Segmented<T extends string>({ label, value, options, onChange }: Props<T>) {
  const root = useRef<HTMLDivElement>(null);
  const [mark, setMark] = useState<{ x: number; w: number }>();
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const measure = () => {
      const on = el.querySelector<HTMLElement>('[aria-checked="true"]');
      if (on) setMark((m) => (m && m.x === on.offsetLeft && m.w === on.offsetWidth ? m : { x: on.offsetLeft, w: on.offsetWidth }));
    };
    measure();
    // The control can change size after the first paint (fonts, a narrower toolbar), so measure again then.
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [value, options.length]);

  function onKey(e: React.KeyboardEvent) {
    const i = options.findIndex((o) => o.value === value);
    const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = options[(i + step + options.length) % options.length]!;
    onChange(next.value);
    requestAnimationFrame(() => root.current?.querySelector<HTMLElement>('[aria-checked="true"]')?.focus());
  }

  return (
    <div className="h-seg" role="radiogroup" aria-label={label} ref={root} onKeyDown={onKey}>
      {mark && <span className="h-seg__mark" aria-hidden="true" style={{ width: mark.w, transform: `translateX(${mark.x}px)` }} />}
      {options.map((o) => (
        <button key={o.value} type="button" role="radio" aria-checked={o.value === value} tabIndex={o.value === value ? 0 : -1} onClick={() => onChange(o.value)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}
