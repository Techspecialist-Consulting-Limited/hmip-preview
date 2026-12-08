/** The connected journey, run against the same services the screens use. */
import { beforeEach, describe, expect, it } from 'vitest';
import { emptyDetails, listingStatus, type PropertyDetails } from '../domain/property';
import { accountService } from './accountService';
import { db } from './db';
import { enquiryService, reportService } from './enquiryService';
import { fileStore } from './fileStore';
import { listingService } from './listingService';
import { propertyService } from './propertyService';
import { reviewService } from './reviewService';

const PASSWORD = 'long-enough';
const pdf = (name = 'title.pdf') => new File(['%PDF-1.4 sample'], name, { type: 'application/pdf' });
const png = () => new File([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 1, 2, 3])], 'front.png', { type: 'image/png' });

const details: PropertyDetails = {
  ...emptyDetails(),
  title: '3-bedroom detached house',
  type: 'House',
  buildingType: 'Detached',
  description: 'A three-bedroom house with parking and a small garden.',
  state: 'Plateau',
  city: 'Jos',
  lga: 'Jos North',
  neighbourhood: 'Rayfield',
  price: 40_000_000,
  bedrooms: 3,
  bathrooms: 3,
  sizeSqm: 150,
  completion: 'Completed',
};

async function register(role: 'buyer' | 'seller', email: string) {
  accountService.signOut();
  await accountService.register({ role, name: 'Test Person', email, phone: '08031234567', password: PASSWORD, category: role === 'seller' ? 'Estate agent' : undefined });
  return accountService.current()!.id;
}
const signIn = async (email: string) => {
  accountService.signOut();
  expect(await accountService.signIn(email, PASSWORD)).toBe(true);
};

async function sendVerification() {
  accountService.saveProfile({ businessName: 'Plateau Homes', registrationNumber: 'TEST-1', address: '1 Test Close', state: 'Plateau' });
  await accountService.addVerificationDocument(pdf('registration.pdf'), 'Business registration document');
  accountService.submitVerification();
}

async function verifiedSeller(email = 'seller@example.com') {
  const id = await register('seller', email);
  await sendVerification();
  reviewService.verifySeller(id);
  return id;
}

async function completeDraft() {
  const id = propertyService.create(details);
  await propertyService.addPhoto(id, png());
  await propertyService.addDocument(id, pdf(), 'Certificate of Occupancy');
  return id;
}

function approveAndPublish(id: string) {
  reviewService.startReview(id);
  reviewService.completeChecks(id);
  reviewService.approve(id);
  reviewService.publish(id);
}

const found = async () => (await listingService.search({ state: 'Plateau', maxPrice: 50e6 })).map((l) => l.id);

beforeEach(async () => {
  await fileStore.clear();
  db.reset();
});

describe('seller to buyer', () => {
  it('runs the whole journey', async () => {
    const sellerId = await register('seller', 'seller@example.com');
    expect(accountService.current()!.verification).toBe('not-submitted');
    await sendVerification();
    reviewService.verifySeller(sellerId);

    const id = await completeDraft();
    expect(await found()).toEqual([]);
    propertyService.submit(id);

    reviewService.startReview(id);
    reviewService.requestInfo(id, 'Please add the survey plan.');
    expect(listingStatus(propertyService.get(id)!).label).toBe('More information needed');
    expect(() => propertyService.submit(id)).toThrow(/Reply/);
    await propertyService.addDocument(id, pdf('survey.pdf'), 'Survey plan');
    propertyService.submit(id, 'Survey plan added.');

    reviewService.startReview(id);
    reviewService.approve(id);
    // Approval of the submission is not publication.
    expect(await found()).toEqual([]);
    reviewService.publish(id);
    expect(await found()).toEqual([id]);

    const listing = (await listingService.get(id))!;
    // Approval and publication say nothing about the checks or a registry.
    expect(listing.propertyCheck).toBe('under-review');
    expect(listing.sellerName).toBe('Plateau Homes');
    expect(JSON.stringify(listing)).not.toMatch(/title\.pdf|survey\.pdf|TEST-1|seller@example/);

    const buyerId = await register('buyer', 'buyer@example.com');
    const enquiryId = enquiryService.send(id, 'Is the house still available?');
    expect(enquiryService.get(enquiryId)!.other.email).toBeUndefined();

    await signIn('seller@example.com');
    const [received] = enquiryService.mine();
    expect(received!.other).toMatchObject({ email: 'buyer@example.com' });
    enquiryService.reply(enquiryId, 'Yes, you can view it on Saturday.');

    await signIn('buyer@example.com');
    expect(accountService.current()!.id).toBe(buyerId);
    expect(enquiryService.get(enquiryId)!.messages.map((m) => m.from)).toEqual(['buyer', 'seller']);
  });
});

describe('eligibility', () => {
  it('refuses properties from unverified sellers', async () => {
    const id = await register('seller', 'new@example.com');
    expect(() => propertyService.create(details)).toThrow(/verified/);
    await sendVerification();
    expect(() => propertyService.create(details)).toThrow(/verified/);
    expect(() => accountService.saveProfile({ businessName: 'x', registrationNumber: 'x', address: 'xxxxx', state: 'Lagos' })).toThrow();
    reviewService.requestSellerInfo(id, 'Send a clearer copy.');
    expect(() => accountService.submitVerification()).toThrow(/Reply/);
    accountService.saveProfile(accountService.current()!.profile!, 'Done.');
    accountService.submitVerification();
    reviewService.rejectSeller(id, 'The details do not match.');
    expect(() => propertyService.create(details)).toThrow(/verified/);
    accountService.submitVerification();
    expect(accountService.current()!.verification).toBe('submitted');
  });

  it('refuses incomplete submissions and early publication', async () => {
    await verifiedSeller();
    const id = propertyService.create(details);
    expect(() => propertyService.submit(id)).toThrow(/Photos and documents/);
    expect(() => reviewService.publish(id)).toThrow(/not been approved/);
    await propertyService.addPhoto(id, png());
    await propertyService.addDocument(id, pdf(), 'Certificate of Occupancy');
    propertyService.submit(id);
    expect(() => reviewService.publish(id)).toThrow();
    expect(() => propertyService.save(id, details)).toThrow(/reviewing/);
  });

  it('keeps rejected submissions private', async () => {
    await verifiedSeller();
    const id = await completeDraft();
    propertyService.submit(id);
    reviewService.reject(id, 'The photograph is of another building.');
    expect(await found()).toEqual([]);
    expect(await listingService.get(id)).toBeUndefined();
    expect(listingStatus(propertyService.get(id)!).label).toBe('Not approved');
  });

  it('continues a saved draft', async () => {
    await verifiedSeller();
    const id = propertyService.create({ ...emptyDetails(), title: 'Half finished' });
    await signIn('seller@example.com');
    expect(propertyService.get(id)!.details.title).toBe('Half finished');
    propertyService.save(id, details);
    expect(propertyService.get(id)!.details.city).toBe('Jos');
  });

  it('takes a seller’s listings offline if verification is withdrawn', async () => {
    const sellerId = await verifiedSeller();
    const id = await completeDraft();
    propertyService.submit(id);
    approveAndPublish(id);
    reviewService.rejectSeller(sellerId, 'Registration has lapsed.');
    expect(await found()).toEqual([]);
  });
});

describe('published listings', () => {
  let id = '';
  beforeEach(async () => {
    await verifiedSeller();
    id = await completeDraft();
    propertyService.submit(id);
    approveAndPublish(id);
  });

  it('keeps showing the approved version until changes are approved', async () => {
    propertyService.save(id, { ...details, price: 45_000_000 });
    expect((await listingService.get(id))!.price).toBe(40_000_000);
    propertyService.submit(id);
    reviewService.startReview(id);
    expect((await listingService.get(id))!.propertyCheck).toBe('review-completed');
    reviewService.approve(id);
    expect((await listingService.get(id))!.price).toBe(40_000_000);
    reviewService.publish(id);
    expect((await listingService.get(id))!.price).toBe(45_000_000);
  });

  it('lets the seller drop a refused change', async () => {
    propertyService.save(id, { ...details, price: 90_000_000 });
    propertyService.submit(id);
    reviewService.reject(id, 'The price does not match the valuation.');
    propertyService.discardChanges(id);
    expect(propertyService.get(id)!.details.price).toBe(40_000_000);
    expect(listingStatus(propertyService.get(id)!).label).toBe('Published');
  });

  it('never republishes a listing the seller took offline without a new submission', async () => {
    propertyService.withdraw(id);
    expect(() => reviewService.publish(id)).toThrow(/taken it offline/);
    propertyService.submit(id);
    approveAndPublish(id);
    expect(await found()).toEqual([id]);
  });

  it('does not treat an unchanged save as a change', () => {
    propertyService.save(id, propertyService.get(id)!.details);
    expect(propertyService.get(id)!.review.status).toBe('approved');
  });

  it('removes sold properties from search and refuses enquiries', async () => {
    propertyService.setAvailability(id, 'Sold');
    expect(await found()).toEqual([]);
    expect((await listingService.get(id))!.availability).toBe('Sold');
    expect(() => propertyService.setAvailability(id, 'Rented')).toThrow();
    await register('buyer', 'buyer@example.com');
    expect(() => enquiryService.send(id, 'Is it still for sale?')).toThrow(/no longer available/);
  });

  it('hides withdrawn, suspended and removed listings', async () => {
    propertyService.withdraw(id);
    expect(await listingService.get(id)).toBeUndefined();
    propertyService.submit(id);
    approveAndPublish(id);
    reviewService.suspend(id, 'A complaint is being looked into.');
    expect(await listingService.get(id)).toBeUndefined();
    reviewService.remove(id, 'The complaint was upheld.');
    expect(() => propertyService.submit(id)).toThrow();
    expect(() => reviewService.publish(id)).toThrow();
  });

  it('records a report without an account', () => {
    accountService.signOut();
    reportService.send(id, 'Suspected fraud', 'The price looks far too low.');
    expect(db.read().reports).toHaveLength(1);
    expect(() => reportService.send('hm-113', 'Something else', 'Not published at all.')).toThrow();
  });

  it('keeps other people out', async () => {
    const documentId = propertyService.get(id)!.documents[0]!.id;
    await register('buyer', 'buyer@example.com');
    const enquiryId = enquiryService.send(id, 'Is the house still available?');
    expect(() => propertyService.get(id)).toThrow(/seller account/);
    await expect(propertyService.openDocument(documentId)).rejects.toThrow();

    await verifiedSeller('other@example.com');
    expect(propertyService.get(id)).toBeUndefined();
    expect(() => propertyService.save(id, details)).toThrow(/not in your account/);
    expect(() => propertyService.setAvailability(id, 'Sold')).toThrow(/not in your account/);
    await expect(propertyService.openDocument(documentId)).rejects.toThrow(/not available/);
    expect(enquiryService.get(enquiryId)).toBeUndefined();
    expect(() => enquiryService.reply(enquiryId, 'I am not the seller.')).toThrow(/not in your account/);

    await register('buyer', 'second@example.com');
    expect(enquiryService.mine()).toEqual([]);
    accountService.signOut();
    expect(() => enquiryService.mine()).toThrow(/Sign in/);
  });
});

describe('accounts and files', () => {
  it('prevents duplicates and never stores the password', async () => {
    await register('buyer', 'Buyer@Example.com');
    await expect(register('seller', 'buyer@example.com')).rejects.toThrow(/already exists/);
    expect(JSON.stringify(db.read())).not.toContain(PASSWORD);
  });

  it('recovers a password with a single-use code and limited attempts', async () => {
    await register('buyer', 'buyer@example.com');
    accountService.signOut();
    accountService.requestRecovery('nobody@example.com');
    expect(db.read().outbox).toHaveLength(0);
    accountService.requestRecovery('buyer@example.com');
    const code = db.read().recovery[0]!.code;
    for (let i = 0; i < 5; i++) await expect(accountService.resetPassword('buyer@example.com', 'wrong', 'new-password')).rejects.toThrow();
    await expect(accountService.resetPassword('buyer@example.com', code, 'new-password')).rejects.toThrow();
    accountService.requestRecovery('buyer@example.com');
    const fresh = db.read().recovery[0]!.code;
    await accountService.resetPassword('buyer@example.com', fresh, 'new-password');
    await expect(accountService.resetPassword('buyer@example.com', fresh, 'another-one')).rejects.toThrow();
    accountService.signOut();
    expect(await accountService.signIn('buyer@example.com', 'new-password')).toBe(true);
  });

  it('rejects unsuitable uploads', async () => {
    await verifiedSeller();
    const id = propertyService.create(details);
    await expect(propertyService.addPhoto(id, pdf())).rejects.toThrow(/not an accepted file type/);
    await expect(propertyService.addPhoto(id, new File(['hello'], 'fake.png', { type: 'image/png' }))).rejects.toThrow(/could not be read/);
    const huge = new File([new Uint8Array(6 * 1024 * 1024)], 'huge.png', { type: 'image/png' });
    await expect(propertyService.addPhoto(id, huge)).rejects.toThrow(/larger than 5 MB/);
  });
});
