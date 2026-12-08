import { useEffect, useState, useSyncExternalStore } from 'react';
import { accountService } from '../services/accountService';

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

/** `undefined` while loading. `key` must change whenever the request does. */
export function useAsync<T>(load: () => Promise<T>, key: string): { data: T } | undefined {
  const [result, setResult] = useState<{ key: string; data: T }>();
  useEffect(() => {
    let live = true;
    load().then((data) => live && setResult({ key, data }));
    return () => {
      live = false;
    };
    // `load` is recreated each render; `key` identifies the request.
  }, [key]);
  return result?.key === key ? result : undefined;
}

/** The signed-in account, kept current across the app. */
export function useAccount() {
  useSyncExternalStore(accountService.subscribe, accountService.sessionEmail);
  return accountService.current();
}

export function usePageTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} | HMIP` : 'Housing Market Information Platform';
  }, [title]);
}
