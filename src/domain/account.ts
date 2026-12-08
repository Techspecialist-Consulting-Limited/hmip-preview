import type { SellerCategory } from './listing';
import type { SupportingDocument } from './property';

export const SELLER_CATEGORIES: SellerCategory[] = ['Individual property owner', 'Estate agent', 'Property developer'];
export const isBusiness = (category?: SellerCategory) => category === 'Estate agent' || category === 'Property developer';

export type Role = 'buyer' | 'seller';
/** Verification of the person or business. It says nothing about any property. */
export type VerificationStatus = 'not-submitted' | 'submitted' | 'info-requested' | 'verified' | 'rejected';

export interface SellerProfile {
  address: string;
  state: string;
  businessName: string;
  registrationNumber: string;
  documents: SupportingDocument[];
}

export interface Account {
  id: string;
  role: Role;
  name: string;
  email: string;
  phone: string;
  category?: SellerCategory;
  verification: VerificationStatus;
  /** What the reviewer asked for, or why the account was not verified. */
  reviewMessage?: string;
  /** The seller's answer to that message. */
  response?: string;
  profile?: SellerProfile;
  createdOn: string;
}

export const emptyProfile = (): SellerProfile => ({ address: '', state: '', businessName: '', registrationNumber: '', documents: [] });

/** The name buyers see: the business for agents and developers. */
export const publicName = (a: Account) => (isBusiness(a.category) && a.profile?.businessName) || a.name;

/** Details can be changed until they are sent, and again when HMIP asks or declines. */
export const canEditVerification = (status: VerificationStatus) => status !== 'submitted' && status !== 'verified';

export interface Registration {
  role: Role;
  name: string;
  email: string;
  phone: string;
  password: string;
  category?: SellerCategory;
}

export type Errors = Record<string, string>;

export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
export const isPhone = (value: string) => /^(\+?234|0)[789]\d{9}$/.test(value.replace(/[\s-]/g, ''));
export const passwordError = (value: string) => (value.length < 8 ? 'Use at least 8 characters.' : '');

export function validateContact({ name, phone }: { name: string; phone: string }): Errors {
  const errors: Errors = {};
  if (name.trim().length < 3) errors.name = 'Enter your full name.';
  if (!isPhone(phone)) errors.phone = 'Enter a Nigerian mobile number, such as 0803 123 4567.';
  return errors;
}

export function validateRegistration(r: Registration): Errors {
  const errors: Errors = {};
  if (r.role === 'seller' && !r.category) errors.category = 'Choose the kind of seller you are.';
  const contact = validateContact(r);
  if (contact.name) errors.name = contact.name;
  if (!isEmail(r.email)) errors.email = 'Enter an email address, such as name@example.com.';
  if (contact.phone) errors.phone = contact.phone;
  if (passwordError(r.password)) errors.password = passwordError(r.password);
  return errors;
}

export function validateProfile(category: SellerCategory | undefined, p: SellerProfile): Errors {
  const errors: Errors = {};
  if (isBusiness(category)) {
    if (!p.businessName.trim()) errors.businessName = 'Enter the registered business name.';
    if (!p.registrationNumber.trim()) errors.registrationNumber = 'Enter the business registration number.';
  }
  if (p.address.trim().length < 5) errors.address = isBusiness(category) ? 'Enter the business address.' : 'Enter your address.';
  if (!p.state) errors.state = 'Choose a state.';
  if (!p.documents.length) errors.documents = 'Add at least one supporting document.';
  return errors;
}
