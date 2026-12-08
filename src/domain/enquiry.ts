export interface Message {
  from: 'buyer' | 'seller';
  text: string;
  on: string;
}

/** One conversation between a buyer and a seller about one property (FRS 4.4). */
export interface Enquiry {
  id: string;
  listingId: string;
  /** Copied when sent, so the record survives changes to the listing. */
  listingReference: string;
  listingTitle: string;
  buyerId: string;
  sellerId: string;
  createdOn: string;
  messages: Message[];
}

export const enquiryStatus = (e: Enquiry) => (e.messages.at(-1)?.from === 'seller' ? 'Replied' : 'Awaiting reply');

export const REPORT_REASONS = ['Suspected fraud', 'Information is wrong', 'No longer available', 'Something else'];

export interface Report {
  id: string;
  listingId: string;
  listingReference: string;
  reason: string;
  details: string;
  /** Optional: only if the person wants to be contacted. */
  contact: string;
  createdOn: string;
  status: 'open' | 'closed';
  note?: string;
}
