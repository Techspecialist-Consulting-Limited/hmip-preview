import type { Account, Enquiry, Registration } from '../domain/account';

/**
 * Accounts and enquiries kept in this browser. This stands in for a server:
 * it is not real authentication and must be replaced before production.
 */
const KEYS = { accounts: 'hmip.accounts', session: 'hmip.session', enquiries: 'hmip.enquiries' };
type Stored = Account & { salt: string; hash: string };

function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) ?? '') as T;
  } catch {
    return fallback;
  }
}
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

const listeners = new Set<() => void>();
function setSession(email: string | null) {
  if (email) write(KEYS.session, email);
  else localStorage.removeItem(KEYS.session);
  listeners.forEach((notify) => notify());
}

async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

const normalise = (email: string) => email.trim().toLowerCase();
const strip = ({ salt: _salt, hash: _hash, ...account }: Stored): Account => account;

export const accountService = {
  subscribe(notify: () => void) {
    listeners.add(notify);
    return () => listeners.delete(notify);
  },
  /** Email of the signed-in person, or an empty string. */
  sessionEmail: () => read<string>(KEYS.session, ''),
  current(): Account | undefined {
    const email = accountService.sessionEmail();
    const found = read<Stored[]>(KEYS.accounts, []).find((a) => a.email === email);
    return found && strip(found);
  },
  async register({ password, ...details }: Registration): Promise<{ error?: string }> {
    const accounts = read<Stored[]>(KEYS.accounts, []);
    const email = normalise(details.email);
    if (accounts.some((a) => a.email === email)) return { error: 'An account with this email already exists. Sign in instead.' };
    const salt = crypto.randomUUID();
    accounts.push({
      ...details,
      email,
      verification: details.role === 'seller' ? 'pending' : undefined,
      salt,
      hash: await hashPassword(password, salt),
    });
    write(KEYS.accounts, accounts);
    setSession(email);
    return {};
  },
  async signIn(email: string, password: string): Promise<boolean> {
    const found = read<Stored[]>(KEYS.accounts, []).find((a) => a.email === normalise(email));
    if (!found || found.hash !== (await hashPassword(password, found.salt))) return false;
    setSession(found.email);
    return true;
  },
  signOut: () => setSession(null),
  enquiries(): Enquiry[] {
    const email = accountService.sessionEmail();
    return read<Enquiry[]>(KEYS.enquiries, []).filter((e) => e.email === email);
  },
  sendEnquiry(listingId: string, message: string) {
    const all = read<Enquiry[]>(KEYS.enquiries, []);
    all.unshift({
      id: crypto.randomUUID(),
      listingId,
      email: accountService.sessionEmail(),
      message: message.trim(),
      submittedOn: new Date().toISOString(),
      status: 'Sent',
    });
    write(KEYS.enquiries, all);
  },
};
