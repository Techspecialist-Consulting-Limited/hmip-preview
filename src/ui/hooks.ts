import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import { accountService } from '../services/accountService';
import { db } from '../services/db';

export function useMediaQuery(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    () => window.matchMedia(query).matches,
  );
}

/** The width of an element, for drawings that must fit their column. */
export function useElementWidth(fallback: number) {
  const [width, setWidth] = useState(fallback);
  const ref = useCallback((node: HTMLElement | null) => {
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => entry?.contentRect.width && setWidth(entry.contentRect.width));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Re-renders when stored records change, here or in another tab. */
export const useData = () => useSyncExternalStore(db.subscribe, () => `${db.revision()}:${db.sessionId()}`);

/** `undefined` while loading. `key` must change whenever the request does. */
export function useAsync<T>(load: () => Promise<T>, key: string): { data: T } | undefined {
  const version = useData();
  const [result, setResult] = useState<{ key: string; data: T }>();
  useEffect(() => {
    let live = true;
    load().then((data) => live && setResult({ key, data }));
    return () => {
      live = false;
    };
    // `load` is recreated each render; `key` and the data version identify the request.
  }, [key, version]);
  return result?.key === key ? result : undefined;
}

/** The signed-in account, kept current across the app. */
export function useAccount() {
  useData();
  return accountService.current();
}

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | HMIP` : 'Housing Market Information Platform';
  }, [title]);
}
