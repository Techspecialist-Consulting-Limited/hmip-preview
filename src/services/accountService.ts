/**
 * Local accounts. Passwords are salted and hashed (PBKDF2), but anything kept
 * in a browser can be read or altered: this is not real authentication.
 */
import {
  canEditVerification,
  emptyProfile,
  isEmail,
  passwordError,
  validateContact,
  validateProfile,
  validateRegistration,
  type Account,
  type Registration,
  type SellerProfile,
} from '../domain/account';
import { MAX_DOCUMENTS, uploadError, type SupportingDocument } from '../domain/property';
import { db, newId, now, ServiceError, signedIn, type Db, type StoredAccount } from './db';
import { fileStore } from './fileStore';

const CODE_MINUTES = 15;
const CODE_ATTEMPTS = 5;

async function hashPassword(password: string, salt: string) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: 100_000 },
    key,
    256,
  );
  return btoa(String.fromCharCode(...new Uint8Array(bits)));
}

async function credentials(password: string) {
  const salt = newId();
  return { salt, hash: await hashPassword(password, salt) };
}

const normalise = (email: string) => email.trim().toLowerCase();
const strip = ({ salt: _salt, hash: _hash, ...account }: StoredAccount): Account => account;
const mine = (data: Db) => data.accounts.find((a) => a.id === db.sessionId())!;

function editableSeller() {
  const account = signedIn('seller');
  if (!canEditVerification(account.verification)) throw new ServiceError('These details can no longer be changed.');
  return account;
}

export const accountService = {
  current(): Account | undefined {
    const found = db.read().accounts.find((a) => a.id === db.sessionId());
    return found && strip(found);
  },

  async register(r: Registration): Promise<void> {
    const problem = Object.values(validateRegistration(r))[0];
    if (problem) throw new ServiceError(problem);
    const email = normalise(r.email);
    const secret = await credentials(r.password);
    const id = db.update((data) => {
      if (data.accounts.some((a) => a.email === email)) throw new ServiceError('An account with this email already exists. Sign in instead.');
      const account: StoredAccount = {
        id: newId(),
        role: r.role,
        name: r.name.trim(),
        email,
        phone: r.phone.trim(),
        category: r.role === 'seller' ? r.category : undefined,
        verification: 'not-submitted',
        createdOn: now(),
        ...secret,
      };
      data.accounts.push(account);
      return account.id;
    });
    db.setSession(id);
  },

  async signIn(email: string, password: string): Promise<boolean> {
    const found = db.read().accounts.find((a) => a.email === normalise(email));
    if (!found?.salt || found.hash !== (await hashPassword(password, found.salt))) return false;
    db.setSession(found.id);
    return true;
  },

  signOut: () => db.setSession(''),

  /** Always behaves the same, so it cannot be used to discover who has an account. */
  requestRecovery(email: string) {
    if (!isEmail(email)) throw new ServiceError('Enter your email address.');
    const address = normalise(email);
    db.update((data) => {
      if (!data.accounts.some((a) => a.email === address && a.hash)) return;
      const code = String(crypto.getRandomValues(new Uint32Array(1))[0]! % 1_000_000).padStart(6, '0');
      data.recovery = data.recovery.filter((r) => r.email !== address);
      data.recovery.push({ email: address, code, expires: Date.now() + CODE_MINUTES * 60_000, attempts: 0 });
      data.outbox.unshift({ to: address, subject: 'Your HMIP password code', body: `Your code is ${code}. It expires in ${CODE_MINUTES} minutes.`, on: now() });
    });
  },

  async resetPassword(email: string, code: string, password: string) {
    if (passwordError(password)) throw new ServiceError(passwordError(password));
    const address = normalise(email);
    const secret = await credentials(password);
    // Count the attempt first, so guessing is limited.
    const valid = db.update((data) => {
      const request = data.recovery.find((r) => r.email === address);
      if (!request || request.expires < Date.now() || request.attempts >= CODE_ATTEMPTS) return false;
      request.attempts += 1;
      return request.code === code.trim();
    });
    if (!valid) throw new ServiceError('That code is not correct or has expired. Ask for a new one.');
    const id = db.update((data) => {
      const account = data.accounts.find((a) => a.email === address)!;
      Object.assign(account, secret);
      data.recovery = data.recovery.filter((r) => r.email !== address);
      return account.id;
    });
    db.setSession(id);
  },

  updateContact(details: { name: string; phone: string }) {
    const account = signedIn();
    const problem = Object.values(validateContact(details))[0];
    if (problem) throw new ServiceError(problem);
    db.update((data) => {
      const me = mine(data);
      // A verified seller's name is the one HMIP checked.
      if (account.verification !== 'verified' || account.role === 'buyer') me.name = details.name.trim();
      me.phone = details.phone.trim();
    });
  },

  async changePassword(current: string, next: string) {
    const account = signedIn();
    if (!account.salt || account.hash !== (await hashPassword(current, account.salt))) throw new ServiceError('Your current password is not correct.');
    if (passwordError(next)) throw new ServiceError(passwordError(next));
    const secret = await credentials(next);
    db.update((data) => void Object.assign(mine(data), secret));
  },

  /** Saves seller verification details without sending them. */
  saveProfile(profile: Omit<SellerProfile, 'documents'>, response?: string) {
    editableSeller();
    db.update((data) => {
      const me = mine(data);
      me.profile = { ...emptyProfile(), ...me.profile, ...profile };
      if (response !== undefined) me.response = response;
    });
  },

  async addVerificationDocument(file: File, kind: string) {
    const account = editableSeller();
    const problem = uploadError('document', file);
    if (problem) throw new ServiceError(problem);
    if ((account.profile?.documents.length ?? 0) >= MAX_DOCUMENTS) throw new ServiceError(`You can add up to ${MAX_DOCUMENTS} documents.`);
    const document: SupportingDocument = { id: await fileStore.put(file), name: file.name, type: file.type, size: file.size, kind };
    db.update((data) => {
      const me = mine(data);
      me.profile ??= emptyProfile();
      me.profile.documents.push(document);
    });
  },

  async removeVerificationDocument(id: string) {
    const account = editableSeller();
    if (!account.profile?.documents.some((d) => d.id === id)) return;
    db.update((data) => {
      const me = mine(data);
      me.profile!.documents = me.profile!.documents.filter((d) => d.id !== id);
    });
    await fileStore.remove(id);
  },

  submitVerification() {
    const account = editableSeller();
    const problem = Object.values(validateProfile(account.category, account.profile ?? emptyProfile()))[0];
    if (problem) throw new ServiceError(problem);
    if (account.verification === 'info-requested' && !account.response?.trim()) throw new ServiceError('Reply to HMIP’s request before sending.');
    db.update((data) => {
      mine(data).verification = 'submitted';
      data.audit.unshift({ on: now(), subject: account.id, action: 'Seller sent verification details', note: account.response });
    });
  },
};
