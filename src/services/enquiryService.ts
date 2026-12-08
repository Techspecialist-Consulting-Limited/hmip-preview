/** Enquiries and issue reports. A conversation is visible only to its buyer and seller. */
import { isEmail, isPhone, publicName } from '../domain/account';
import { REPORT_REASONS, type Enquiry } from '../domain/enquiry';
import { isGone, publicListing } from '../domain/property';
import { db, newId, now, ServiceError, signedIn, type Db } from './db';

function published(data: Db, listingId: string) {
  const record = data.properties.find((p) => p.id === listingId);
  const listing = record && publicListing(record, data.accounts.find((a) => a.id === record.sellerId));
  if (!record || !listing) throw new ServiceError('This property is no longer listed.');
  return { record, listing };
}

const involves = (e: Enquiry, accountId: string) => e.buyerId === accountId || e.sellerId === accountId;

function message(text: string) {
  const trimmed = text.trim();
  if (trimmed.length < 10) throw new ServiceError('Write at least 10 characters.');
  if (trimmed.length > 2000) throw new ServiceError('Keep the message under 2,000 characters.');
  return trimmed;
}

export interface EnquiryView extends Enquiry {
  /** The other person in the conversation. Contact details go to the seller (FRS 4.4). */
  other: { name: string; email?: string; phone?: string };
  listed: boolean;
}

function view(data: Db, e: Enquiry, viewer: string): EnquiryView {
  const forSeller = e.sellerId === viewer;
  const other = data.accounts.find((a) => a.id === (forSeller ? e.buyerId : e.sellerId));
  const record = data.properties.find((p) => p.id === e.listingId);
  return {
    ...e,
    other: forSeller
      ? { name: other?.name ?? 'Buyer', email: other?.email, phone: other?.phone }
      : { name: other ? publicName(other) : 'Seller' },
    listed: !!record && !!publicListing(record, data.accounts.find((a) => a.id === record.sellerId)),
  };
}

export const enquiryService = {
  /** A buyer's first message, or a further one about the same property. */
  send(listingId: string, text: string): string {
    const buyer = signedIn('buyer');
    const body = message(text);
    return db.update((data) => {
      const { record, listing } = published(data, listingId);
      if (isGone(listing.availability)) throw new ServiceError('This property is no longer available.');
      let enquiry = data.enquiries.find((e) => e.listingId === listingId && e.buyerId === buyer.id);
      if (!enquiry) {
        enquiry = {
          id: newId(),
          listingId,
          listingReference: listing.reference,
          listingTitle: `${listing.title}, ${listing.neighbourhood}`,
          buyerId: buyer.id,
          sellerId: record.sellerId,
          createdOn: now(),
          messages: [],
        };
        data.enquiries.push(enquiry);
      }
      enquiry.messages.push({ from: 'buyer', text: body, on: now() });
      return enquiry.id;
    });
  },

  mine(): EnquiryView[] {
    const { id } = signedIn();
    const data = db.read();
    const latest = (e: Enquiry) => e.messages.at(-1)?.on ?? e.createdOn;
    return data.enquiries
      .filter((e) => involves(e, id))
      .sort((a, b) => latest(b).localeCompare(latest(a)))
      .map((e) => view(data, e, id));
  },

  get(enquiryId: string): EnquiryView | undefined {
    return enquiryService.mine().find((e) => e.id === enquiryId);
  },

  reply(enquiryId: string, text: string) {
    const account = signedIn();
    const body = message(text);
    db.update((data) => {
      const enquiry = data.enquiries.find((e) => e.id === enquiryId && involves(e, account.id));
      if (!enquiry) throw new ServiceError('That enquiry is not in your account.');
      enquiry.messages.push({ from: account.role, text: body, on: now() });
    });
  },
};

export const reportService = {
  /** Anyone may report a published listing. No account or name is asked for. */
  send(listingId: string, reason: string, details: string, contact = '') {
    if (!REPORT_REASONS.includes(reason)) throw new ServiceError('Choose what is wrong.');
    if (details.trim().length < 10) throw new ServiceError('Describe the problem in at least 10 characters.');
    const reach = contact.trim();
    if (reach && !isEmail(reach) && !isPhone(reach)) throw new ServiceError('Enter an email address or Nigerian mobile number, or leave it empty.');
    db.update((data) => {
      const { listing } = published(data, listingId);
      data.reports.unshift({
        id: newId(),
        listingId,
        listingReference: listing.reference,
        reason,
        details: details.trim().slice(0, 2000),
        contact: reach,
        createdOn: now(),
        status: 'open',
      });
    });
  },
};
