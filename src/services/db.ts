/**
 * The local stand-in for a database. Every workflow reads and writes the same
 * records here, so a decision made in one place shows everywhere. A server must
 * replace this before production: nothing kept in a browser is secure.
 */
import { seed } from '../data/dev/seed';
import type { Account } from '../domain/account';
import type { Enquiry, Report } from '../domain/enquiry';
import type { PropertyRecord } from '../domain/property';

export type StoredAccount = Account & { salt?: string; hash?: string };

export interface Db {
  version: number;
  accounts: StoredAccount[];
  properties: PropertyRecord[];
  enquiries: Enquiry[];
  reports: Report[];
  /** Verification, review and publication history (FRS 7.5). */
  audit: { on: string; subject: string; action: string; note?: string }[];
  /** Messages a server would email. Only the local review desk can read them. */
  outbox: { to: string; subject: string; body: string; on: string }[];
  recovery: { email: string; code: string; expires: number; attempts: number }[];
}

const VERSION = 4;
const KEY = 'hmip.db';
const SESSION = 'hmip.session';

function memoryStorage() {
  const map = new Map<string, string>();
  return {
    getItem: (k: string) => map.get(k) ?? null,
    setItem: (k: string, v: string) => void map.set(k, v),
    removeItem: (k: string) => void map.delete(k),
  };
}
// Tests run without a browser.
const storage = typeof window === 'undefined' ? memoryStorage() : window.localStorage;

let cache: Db | undefined;
let revision = 0;
const listeners = new Set<() => void>();
function changed() {
  revision += 1;
  listeners.forEach((notify) => notify());
}

// Another tab (a reviewer, say) changed the data.
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === KEY || e.key === SESSION) {
      cache = undefined;
      changed();
    }
  });
}

function load(): Db {
  try {
    const saved = JSON.parse(storage.getItem(KEY) ?? '') as Db;
    if (saved.version === VERSION) return saved;
  } catch {
    // Nothing saved yet.
  }
  // Invented listings exist only in development and in a build made with `--mode sample`.
  // Any other build drops them, and their pictures (see vite.config.ts).
  const records = import.meta.env.DEV || import.meta.env.MODE === 'sample' ? seed() : { accounts: [], properties: [] };
  const fresh: Db = { version: VERSION, ...records, enquiries: [], reports: [], audit: [], outbox: [], recovery: [] };
  storage.setItem(KEY, JSON.stringify(fresh));
  return fresh;
}

export const db = {
  read: (): Db => (cache ??= load()),
  /** Applies a change and saves it. If `change` throws, nothing is saved. */
  update<T>(change: (data: Db) => T): T {
    const draft = structuredClone(db.read());
    const result = change(draft);
    try {
      storage.setItem(KEY, JSON.stringify(draft));
    } catch {
      throw new ServiceError('This device has run out of storage space.');
    }
    cache = draft;
    changed();
    return result;
  },
  reset() {
    storage.removeItem(KEY);
    storage.removeItem(SESSION);
    cache = undefined;
    changed();
  },
  subscribe(notify: () => void) {
    listeners.add(notify);
    return () => void listeners.delete(notify);
  },
  revision: () => revision,
  sessionId: () => storage.getItem(SESSION) ?? '',
  setSession(id: string) {
    if (id) storage.setItem(SESSION, id);
    else storage.removeItem(SESSION);
    changed();
  },
};

/** A refusal whose message is safe to show to the person. */
export class ServiceError extends Error {}

export const newId = () => crypto.randomUUID();
export const now = () => new Date().toISOString();

/** The signed-in account. Every protected action starts here, never with an id from a page. */
export function signedIn(role?: Account['role']): StoredAccount {
  const account = db.read().accounts.find((a) => a.id === db.sessionId());
  if (!account) throw new ServiceError('Sign in to continue.');
  if (role && account.role !== role) throw new ServiceError(`This needs a ${role} account.`);
  return account;
}
