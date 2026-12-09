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
    const on = root.current?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (on) setMark({ x: on.offsetLeft, w: on.offsetWidth });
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
