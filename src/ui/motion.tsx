/**
 * Shared motion. Content is always in the page: motion only changes how it arrives.
 * Nothing is hidden unless `html.h-motion` is set (see `startMotion`), which happens only for people who have not
 * asked for reduced motion and whose browser can report when an element is on screen.
 */
import { createElement, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';

const REDUCED = '(prefers-reduced-motion: reduce)';

export const prefersReducedMotion = () => typeof window !== 'undefined' && window.matchMedia(REDUCED).matches;

/** Turns motion on for the page, and follows the person's setting if it changes. */
export function startMotion() {
  const root = document.documentElement;
  const list = window.matchMedia(REDUCED);
  const apply = () => root.classList.toggle('h-motion', !list.matches && 'IntersectionObserver' in window);
  apply();
  list.addEventListener('change', apply);
}

/** True once the element has been on screen. It stays true, so nothing replays when the person scrolls back. */
export function useInView<T extends Element>(margin = '0px 0px -12% 0px') {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || seen) return;
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          observer.disconnect();
        }
      },
      { rootMargin: margin },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [seen, margin]);
  return [ref, seen] as const;
}

/**
 * Fades content in and up as it reaches the screen. With `stagger`, each child follows the one before.
 * With `image`, a picture inside settles from a slight zoom.
 */
export function Reveal({ as = 'div', stagger, image, className, children, ...rest }: {
  as?: string;
  stagger?: boolean;
  image?: boolean;
  className?: string;
  children: ReactNode;
  id?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
}) {
  const [ref, seen] = useInView<HTMLElement>();
  const classes = ['h-reveal', stagger && 'h-reveal--stagger', image && 'h-reveal--image', seen && 'is-in', className].filter(Boolean).join(' ');
  return createElement(as, { ref, className: classes, ...rest }, children);
}

/**
 * A number that counts up to its real value once, when first seen. The full value is always in the page for
 * screen readers and for anyone who prefers reduced motion; the count stops exactly on it.
 */
export function CountUp({ text, duration = 900 }: { text: string; duration?: number }) {
  const parsed = /^(\D*?)(\d[\d,]*(?:\.\d+)?)(.*)$/.exec(text);
  const [ref, seen] = useInView<HTMLSpanElement>('0px 0px -8% 0px');
  const motionOn = typeof document !== 'undefined' && document.documentElement.classList.contains('h-motion');
  const [prefix = '', digits = '0', suffix = ''] = parsed ? parsed.slice(1) : [];
  const end = Number(digits.replace(/,/g, ''));
  const decimals = digits.includes('.') ? digits.split('.')[1]!.length : 0;
  const format = (n: number) =>
    prefix + n.toLocaleString('en-NG', { minimumFractionDigits: decimals, maximumFractionDigits: decimals, useGrouping: digits.includes(',') }) + suffix;
  // Before the count starts the figure reads zero, so it never flashes its final value first.
  const [shown, setShown] = useState<string | undefined>(parsed && motionOn ? format(0) : undefined);
  useEffect(() => {
    if (!parsed || !seen || !motionOn) return;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      setShown(t === 1 ? undefined : format(end * (1 - (1 - t) ** 3)));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
    // The count runs once, for the text it first saw.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  return (
    <span ref={ref}>
      <span className={shown === undefined ? undefined : 'nds-sr-only'}>{text}</span>
      {shown !== undefined && <span aria-hidden="true">{shown}</span>}
    </span>
  );
}

/** Style helper for a custom delay on one element, in milliseconds. */
export const delay = (ms: number): CSSProperties => ({ '--h-delay': `${ms}ms` }) as CSSProperties;
