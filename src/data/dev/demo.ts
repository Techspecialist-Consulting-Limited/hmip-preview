/**
 * DEMONSTRATION ACCOUNTS (invented). They exist wherever the sample data exists, so anyone can sign in
 * and try the buyer and seller journeys. The password is the same for all of them. The hashes below are
 * PBKDF2-SHA-256 (100,000 rounds) of that password with the salt shown, as the account service expects.
 */
import type { Enquiry } from '../../domain/enquiry';
import type { PropertyRecord } from '../../domain/property';
import type { StoredAccount } from '../../services/db';

export const DEMO_PASSWORD = 'Demo-HMIP-2025';

export const DEMO_PEOPLE = [
  { email: 'chinedu.buyer@example.com', role: 'Buyer', name: 'Chinedu Okeke', note: 'Has one enquiry with a reply and one waiting for a reply.', salt: 'demo-buyer', hash: '1AMUDo4Y5Ee7sgiNQ1zUjxCqbQksyI8g8iLROfDDp4s=' },
  { email: 'amina.owner@example.com', role: 'Seller, individual property owner', name: 'Amina Bello', note: 'Verified. Three listings, one to rent.', salt: 'demo-owner', hash: 'OAIuknOerE8DOTWYMWSBjKYAjKTX7Mlj2zYxtP9BJow=' },
  { email: 'ogunleye.agent@example.com', role: 'Seller, estate agent', name: 'Ogunleye Estates', note: 'Verified. Three listings. Has an enquiry to answer.', salt: 'demo-agent', hash: 'DRG9gocULBFgeV/u+BvDM+zdwtxs7YwQWciJ49vpRfw=' },
  { email: 'northgate.developer@example.com', role: 'Seller, property developer', name: 'Northgate Homes', note: 'Verified. Two listings.', salt: 'demo-developer', hash: 'b8lluT3mkjJ/5SE7e2AfYVe35JxFzkfqOGzRxPGfEAw=' },
] as const;

const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();

/** Gives the demonstration sellers their sign-in details and adds the buyer with two conversations. */
export function addDemoPeople(accounts: StoredAccount[], properties: PropertyRecord[]): Enquiry[] {
  for (const p of DEMO_PEOPLE) {
    const seller = accounts.find((a) => a.name === p.name);
    if (p.role !== 'Buyer' && seller) Object.assign(seller, { email: p.email, phone: '08031230001', salt: p.salt, hash: p.hash });
  }
  const buyerInfo = DEMO_PEOPLE[0];
  const buyer: StoredAccount = {
    id: 'demo-buyer-1',
    role: 'buyer',
    name: buyerInfo.name,
    email: buyerInfo.email,
    phone: '08031230002',
    verification: 'not-submitted',
    createdOn: hoursAgo(72),
    salt: buyerInfo.salt,
    hash: buyerInfo.hash,
  };
  accounts.push(buyer);

  const talk = (listingId: string, messages: Enquiry['messages']): Enquiry[] => {
    const record = properties.find((r) => r.id === listingId);
    if (!record?.live) return [];
    return [{
      id: `demo-enquiry-${listingId}`,
      listingId: record.id,
      listingReference: record.reference,
      listingTitle: `${record.live.details.title}, ${record.live.details.neighbourhood}`,
      buyerId: buyer.id,
      sellerId: record.sellerId,
      createdOn: messages[0]!.on,
      messages,
    }];
  };
  return [
    ...talk('hm-102', [
      { from: 'buyer', text: 'Is the title document a Certificate of Occupancy, and can I see the property this weekend?', on: hoursAgo(50) },
      { from: 'seller', text: 'Yes, it is a Certificate of Occupancy. You can come on Saturday at 11am. Please confirm and I will send the exact address.', on: hoursAgo(44) },
    ]),
    ...talk('hm-106', [{ from: 'buyer', text: 'Is the price negotiable, and are service charges included?', on: hoursAgo(5) }]),
  ];
}
