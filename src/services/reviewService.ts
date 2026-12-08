/**
 * Stands in for the HMIP Admin Portal's decisions on this device (FRS 7).
 * Imported only by the development review desk and by tests, never by the
 * public, buyer or seller screens, so production builds do not contain it.
 */
import type { VerificationStatus } from '../domain/account';
import { availabilityOptions, publicationBlockers, type PropertyRecord } from '../domain/property';
import { db, now, ServiceError, type Db, type StoredAccount } from './db';
import { fileStore } from './fileStore';

function log(data: Db, subject: string, action: string, note?: string) {
  data.audit.unshift({ on: now(), subject, action, note: note?.trim() || undefined });
}

const reason = (note: string) => {
  if (!note.trim()) throw new ServiceError('Write a note for the seller.');
  return note.trim();
};

function property(id: string, change: (record: PropertyRecord, data: Db, seller: StoredAccount) => void) {
  db.update((data) => {
    const record = data.properties.find((p) => p.id === id);
    const seller = data.accounts.find((a) => a.id === record?.sellerId);
    if (!record || !seller) throw new ServiceError('Property not found.');
    change(record, data, seller);
    record.updatedOn = now();
  });
}

function seller(id: string, allowed: VerificationStatus[], next: VerificationStatus, action: string, note?: string) {
  db.update((data) => {
    const account = data.accounts.find((a) => a.id === id && a.role === 'seller');
    if (!account || !allowed.includes(account.verification)) throw new ServiceError('This decision does not apply to the account.');
    account.verification = next;
    account.reviewMessage = note?.trim() || undefined;
    account.response = undefined;
    log(data, id, action, note);
  });
}

const need = (condition: boolean, message: string) => {
  if (!condition) throw new ServiceError(message);
};

export const reviewService = {
  snapshot: () => db.read(),
  openFile: (id: string) => fileStore.get(id),

  verifySeller: (id: string) => seller(id, ['submitted'], 'verified', 'Seller verified'),
  requestSellerInfo: (id: string, note: string) => seller(id, ['submitted'], 'info-requested', 'More seller information requested', reason(note)),
  /** Also withdraws an earlier verification, which takes the seller's listings offline. */
  rejectSeller: (id: string, note: string) => seller(id, ['submitted', 'verified'], 'rejected', 'Seller not verified', reason(note)),

  /** FRS lists buyer verification. No policy is agreed, so it gates nothing. */
  verifyBuyer(id: string) {
    db.update((data) => {
      const account = data.accounts.find((a) => a.id === id && a.role === 'buyer');
      need(!!account, 'No such buyer.');
      account!.verification = 'verified';
      log(data, id, 'Buyer marked verified');
    });
  },

  startReview: (id: string) =>
    property(id, (r, data) => {
      need(r.review.status === 'submitted', 'Only a new submission can be taken up.');
      r.review.status = 'in-review';
      r.check = 'under-review';
      log(data, id, 'Review started');
    }),

  /** Records that the administrative checks are done. It confirms nothing with a registry. */
  completeChecks: (id: string) =>
    property(id, (r, data) => {
      const reviewing = r.review.status === 'in-review';
      const publishedAwaiting = r.review.status === 'approved' && !!r.live && r.live.check !== 'review-completed';
      need(reviewing || publishedAwaiting, 'Start the review first.');
      r.check = 'review-completed';
      if (publishedAwaiting) r.live!.check = 'review-completed';
      log(data, id, 'Administrative checks completed');
    }),

  requestInfo: (id: string, note: string) =>
    property(id, (r, data) => {
      need(r.review.status === 'submitted' || r.review.status === 'in-review', 'This property is not awaiting review.');
      r.review = { ...r.review, status: 'info-requested', message: reason(note), response: undefined };
      log(data, id, 'More property information requested', note);
    }),

  reject: (id: string, note: string) =>
    property(id, (r, data) => {
      need(r.review.status === 'submitted' || r.review.status === 'in-review', 'This property is not awaiting review.');
      r.review = { ...r.review, status: 'rejected', message: reason(note) };
      log(data, id, 'Submission rejected', note);
    }),

  /** Approves the submission. Publishing it is a separate decision. */
  approve: (id: string) =>
    property(id, (r, data) => {
      need(r.review.status === 'in-review', 'Start the review first.');
      r.review = { ...r.review, status: 'approved', message: undefined };
      log(data, id, 'Submission approved');
    }),

  publish: (id: string) =>
    property(id, (r, data, owner) => {
      const [blocker] = publicationBlockers(r, owner);
      need(!blocker, blocker!);
      r.live = {
        details: structuredClone(r.details),
        check: r.check ?? 'documents-submitted',
        listedOn: r.live?.listedOn ?? now(),
        updatedOn: now(),
      };
      r.publication = 'published';
      // "Sold" means nothing for a rental, and "Rented" nothing for a sale.
      if (!availabilityOptions(r.details.transaction).includes(r.availability)) r.availability = 'Available';
      log(data, id, 'Approved for publication and published');
    }),

  suspend: (id: string, note: string) =>
    property(id, (r, data) => {
      need(r.publication === 'published', 'Only a published listing can be suspended.');
      r.publication = 'suspended';
      r.review.message = reason(note);
      log(data, id, 'Listing suspended', note);
    }),

  remove: (id: string, note: string) =>
    property(id, (r, data) => {
      need(r.publication !== 'removed', 'Already removed.');
      r.publication = 'removed';
      r.review.message = reason(note);
      log(data, id, 'Listing removed', note);
    }),

  closeReport(id: string, note: string) {
    db.update((data) => {
      const report = data.reports.find((r) => r.id === id);
      need(!!report, 'No such report.');
      report!.status = 'closed';
      report!.note = note.trim() || undefined;
      log(data, report!.listingId, 'Report closed', note);
    });
  },

  async reset() {
    await fileStore.clear();
    db.reset();
  },
};
