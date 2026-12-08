import type { SellerCategory, SellerCheck } from './listing';

export const SELLER_CATEGORIES: SellerCategory[] = ['Individual property owner', 'Estate agent', 'Property developer'];

export interface Registration {
  role: 'buyer' | 'seller';
  name: string;
  email: string;
  phone: string;
  password: string;
  category?: SellerCategory;
  businessName?: string;
  registrationNumber?: string;
}

export type Account = Omit<Registration, 'password'> & {
  /** Sellers only. A new seller waits for an administrator (FRS 5.2). */
  verification?: SellerCheck;
};

export interface Enquiry {
  id: string;
  listingId: string;
  email: string;
  message: string;
  submittedOn: string;
  status: 'Sent';
}

export const isBusiness = (category?: SellerCategory) => category === 'Estate agent' || category === 'Property developer';

export type FieldErrors = Partial<Record<keyof Registration, string>>;

export function validateRegistration(r: Registration): FieldErrors {
  const errors: FieldErrors = {};
  if (r.name.trim().length < 3) errors.name = 'Enter your full name.';
  if (!/^\S+@\S+\.\S+$/.test(r.email.trim())) errors.email = 'Enter an email address, such as name@example.com.';
  if (!/^(\+?234|0)[789]\d{9}$/.test(r.phone.replace(/[\s-]/g, ''))) errors.phone = 'Enter a Nigerian mobile number, such as 0803 123 4567.';
  if (r.password.length < 8) errors.password = 'Use at least 8 characters.';
  if (r.role === 'seller') {
    if (!r.category) errors.category = 'Choose the kind of seller you are.';
    if (isBusiness(r.category)) {
      if (!r.businessName?.trim()) errors.businessName = 'Enter the registered business name.';
      if (!r.registrationNumber?.trim()) errors.registrationNumber = 'Enter the business registration number.';
    }
  }
  return errors;
}
