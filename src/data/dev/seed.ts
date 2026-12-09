/**
 * DEVELOPMENT DATA. Turns the invented listings into the records the app works
 * with: one verified seller account per name (no password, so nobody can sign
 * in to them) and one property record per listing.
 */
import { emptyProfile, isBusiness } from '../../domain/account';
import type { PropertyRecord } from '../../domain/property';
import type { StoredAccount } from '../../services/db';
import type { Enquiry } from '../../domain/enquiry';
import { addDemoPeople } from './demo';
import { devListings } from './listings';

export function seed(): { accounts: StoredAccount[]; properties: PropertyRecord[]; enquiries: Enquiry[] } {
  const accounts: StoredAccount[] = [];
  const properties = devListings.map((listing): PropertyRecord => {
    const { id, reference, availability, listedOn, updatedOn, sellerName, sellerCategory, propertyCheck, awaitingReview, ...details } = listing;
    let seller = accounts.find((a) => a.name === sellerName);
    if (!seller) {
      const n = accounts.length + 1;
      seller = {
        id: `seed-seller-${n}`,
        role: 'seller',
        name: sellerName,
        email: `seller${n}@example.invalid`,
        phone: '',
        category: sellerCategory,
        verification: 'verified',
        profile: {
          ...emptyProfile(),
          businessName: isBusiness(sellerCategory) ? sellerName : '',
          registrationNumber: isBusiness(sellerCategory) ? `SAMPLE-${n}` : '',
        },
        createdOn: listedOn,
      };
      accounts.push(seller);
    }
    return {
      id,
      reference,
      sellerId: seller.id,
      details,
      documents: [{ id: `seed:${id}`, name: 'sample-document.txt', type: 'text/plain', size: 44, kind: 'Other document' }],
      availability,
      review: awaitingReview ? { status: 'submitted', submittedOn: listedOn } : { status: 'approved' },
      check: propertyCheck,
      live: awaitingReview ? undefined : { details, check: propertyCheck, listedOn, updatedOn },
      publication: awaitingReview ? 'unpublished' : 'published',
      createdOn: listedOn,
      updatedOn,
    };
  });
  const enquiries = addDemoPeople(accounts, properties);
  return { accounts, properties, enquiries };
}
