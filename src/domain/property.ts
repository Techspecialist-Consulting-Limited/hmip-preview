/**
 * A seller's property from first draft to publication (FRS 5, 6 and 9).
 * Five things are recorded separately and none implies another: seller
 * verification (on the account), property checks, submission review,
 * publication and availability.
 */
import type { Account, Errors } from './account';
import { publicName } from './account';
import { isHome, type Listing, type PropertyCheck, type PropertyType, type Transaction } from './listing';

export type ReviewStatus = 'draft' | 'submitted' | 'in-review' | 'info-requested' | 'approved' | 'rejected';
export type Publication = 'unpublished' | 'published' | 'withdrawn' | 'suspended' | 'removed';
export type Availability = 'Available' | 'Under offer' | 'Sold' | 'Rented';

export interface FileRef {
  id: string;
  name: string;
  type: string;
  size: number;
}
/** Restricted: only the seller and reviewers may open it. Never part of a public listing. */
export interface SupportingDocument extends FileRef {
  kind: string;
}

export interface PropertyDetails {
  title: string;
  transaction: Transaction;
  type: PropertyType;
  buildingType?: string;
  description: string;
  state: string;
  city: string;
  lga: string;
  neighbourhood: string;
  /** Asking price, or rent for one year. */
  price: number;
  bedrooms?: number;
  bathrooms?: number;
  toilets?: number;
  sizeSqm: number;
  amenities: string[];
  completion?: 'Completed' | 'Under construction';
  photos: { src: string; alt: string }[];
}

export interface PropertyRecord {
  id: string;
  reference: string;
  sellerId: string;
  /** The seller's working copy. The public never reads this. */
  details: PropertyDetails;
  documents: SupportingDocument[];
  availability: Availability;
  review: { status: ReviewStatus; message?: string; response?: string; submittedOn?: string };
  /** Checks on the working copy. */
  check?: PropertyCheck;
  /** The approved version buyers see. */
  live?: { details: PropertyDetails; check: PropertyCheck; listedOn: string; updatedOn: string };
  publication: Publication;
  createdOn: string;
  updatedOn: string;
}

export const BUILDING_TYPES = ['Detached', 'Semi-detached', 'Terraced', 'Bungalow'];
export const DOCUMENT_KINDS = ['Certificate of Occupancy', 'Deed of assignment', 'Survey plan', 'Authority to sell or rent out', 'Other document'];
export const MAX_PHOTOS = 10;
export const MAX_DOCUMENTS = 10;

export const amenityOptions = (type: PropertyType) =>
  type === 'Land'
    ? ['Fenced', 'Gated estate', 'Tarred road', 'Electricity nearby']
    : ['Parking', 'Security', 'Borehole water', 'Prepaid meter', 'Generator space', 'Staff quarters'];

export const hasRooms = (type: PropertyType) => isHome(type);

export const emptyDetails = (): PropertyDetails => ({
  title: '',
  transaction: 'For sale',
  type: 'House',
  description: '',
  state: '',
  city: '',
  lga: '',
  neighbourhood: '',
  price: 0,
  sizeSqm: 0,
  amenities: [],
  photos: [],
});

/** Drops answers that do not apply once the type or transaction changes. */
export function cleanDetails(d: PropertyDetails): PropertyDetails {
  const rooms = hasRooms(d.type);
  return {
    ...d,
    title: d.title.trim(),
    description: d.description.trim(),
    city: d.city.trim(),
    lga: d.lga.trim(),
    neighbourhood: d.neighbourhood.trim(),
    buildingType: d.type === 'House' ? d.buildingType : undefined,
    bedrooms: rooms ? d.bedrooms : undefined,
    bathrooms: rooms ? d.bathrooms : undefined,
    toilets: d.type === 'Land' ? undefined : d.toilets,
    completion: d.type !== 'Land' && d.transaction === 'For sale' ? d.completion : undefined,
    amenities: d.amenities.filter((a) => amenityOptions(d.type).includes(a)),
  };
}

export const STEPS = ['Property', 'Location', 'Specifications and price', 'Photos and documents', 'Review and submit'];

/** Errors for one stage of the form (1 to 4). */
export function validateStep(step: number, d: PropertyDetails, documents: SupportingDocument[]): Errors {
  const e: Errors = {};
  if (step === 1) {
    if (d.title.trim().length < 5) e.title = 'Enter a short name for the property.';
    else if (d.title.length > 70) e.title = 'Keep the name under 70 characters.';
    if (d.description.trim().length < 30) e.description = 'Describe the property in at least 30 characters.';
  }
  if (step === 2) {
    if (!d.state) e.state = 'Choose a state.';
    if (!d.city.trim()) e.city = 'Enter the city or town.';
    if (!d.lga.trim()) e.lga = 'Enter the local government area.';
    if (!d.neighbourhood.trim()) e.neighbourhood = 'Enter the neighbourhood.';
  }
  if (step === 3) {
    if (d.type === 'House' && !d.buildingType) e.buildingType = 'Choose the kind of house.';
    if (hasRooms(d.type)) {
      if (!d.bedrooms) e.bedrooms = 'Enter the number of bedrooms.';
      if (!d.bathrooms) e.bathrooms = 'Enter the number of bathrooms.';
    }
    if (!d.sizeSqm) e.sizeSqm = 'Enter the size in square metres.';
    if (d.type !== 'Land' && d.transaction === 'For sale' && !d.completion) e.completion = 'Choose the building stage.';
    if (!d.price) e.price = d.transaction === 'For rent' ? 'Enter the yearly rent.' : 'Enter the asking price.';
  }
  if (step === 4) {
    if (!d.photos.length) e.photos = 'Add at least one photograph.';
    if (!documents.length) e.documents = 'Add at least one supporting document.';
  }
  return e;
}

/** First stage with something missing, or 0 when complete. */
export function firstIncompleteStep(d: PropertyDetails, documents: SupportingDocument[]): number {
  return [1, 2, 3, 4].find((step) => Object.keys(validateStep(step, cleanDetails(d), documents)).length) ?? 0;
}

export const availabilityOptions = (transaction: Transaction): Availability[] => ['Available', 'Under offer', transaction === 'For rent' ? 'Rented' : 'Sold'];
export const isGone = (a: Availability) => a === 'Sold' || a === 'Rented';

const awaiting = (r: PropertyRecord) => r.review.status === 'submitted' || r.review.status === 'in-review';
export const canEdit = (r: PropertyRecord) => !awaiting(r) && r.publication !== 'removed';
export const canSubmit = (r: PropertyRecord) =>
  canEdit(r) && (r.review.status !== 'approved' || r.publication === 'withdrawn' || r.publication === 'suspended');
/** Unsent or refused changes to a published listing can be dropped. */
export const canDiscard = (r: PropertyRecord) =>
  r.publication === 'published' && !!r.live && (r.review.status === 'draft' || r.review.status === 'rejected' || r.review.status === 'info-requested');
export const canDelete = (r: PropertyRecord) => !r.live && (r.review.status === 'draft' || r.review.status === 'rejected');

/** Why a property may not be published. Empty means it may. */
export function publicationBlockers(r: PropertyRecord, seller: Account): string[] {
  return [
    seller.verification !== 'verified' && 'The seller is not verified.',
    r.review.status !== 'approved' && 'The submission has not been approved.',
    r.publication === 'removed' && 'The listing has been removed.',
    r.publication === 'withdrawn' && 'The seller has taken it offline.',
  ].filter(Boolean) as string[];
}

/**
 * The only route from a record to something the public can see. Documents and
 * seller identifiers are deliberately not copied.
 */
export function publicListing(r: PropertyRecord, seller: Account | undefined): Listing | undefined {
  if (r.publication !== 'published' || !r.live || seller?.verification !== 'verified' || !seller.category) return;
  const { details, check, listedOn, updatedOn } = r.live;
  return {
    ...details,
    id: r.id,
    reference: r.reference,
    availability: r.availability,
    listedOn,
    updatedOn,
    sellerName: publicName(seller),
    sellerCategory: seller.category,
    sellerCheck: 'verified',
    propertyCheck: check,
  };
}

export interface StatusSummary {
  label: string;
  /** What happens next, in the seller's words. */
  next: string;
  tone: 'action' | 'waiting' | 'live' | 'off';
}

export function listingStatus(r: PropertyRecord): StatusSummary {
  const published = r.publication === 'published';
  const stays = published ? ' The published version stays online.' : '';
  if (r.publication === 'removed') return { label: 'Removed', next: r.review.message ?? 'HMIP has removed this listing.', tone: 'off' };
  if (r.review.status === 'info-requested') return { label: 'More information needed', next: `Reply to HMIP’s request and send it again.${stays}`, tone: 'action' };
  if (r.review.status === 'rejected') return { label: published ? 'Changes not approved' : 'Not approved', next: `Correct it and send it again.${stays}`, tone: 'action' };
  if (awaiting(r)) {
    return {
      label: published ? 'Changes awaiting review' : r.review.status === 'submitted' ? 'Awaiting review' : 'Under review',
      next: `HMIP will review it and tell you the result.${stays}`,
      tone: 'waiting',
    };
  }
  if (r.publication === 'suspended') return { label: 'Suspended', next: r.review.message ?? 'Correct it and send it for review.', tone: 'action' };
  if (r.publication === 'withdrawn') return { label: 'Taken offline', next: 'Send it for review to publish it again.', tone: 'off' };
  if (r.review.status === 'draft') {
    return published
      ? { label: 'Published, with unsent changes', next: 'Send your changes for review.', tone: 'action' }
      : { label: 'Draft', next: 'Finish it and send it for review.', tone: 'action' };
  }
  if (!published) return { label: 'Approved', next: 'Waiting for HMIP to publish it.', tone: 'waiting' };
  return isGone(r.availability)
    ? { label: r.availability, next: 'No longer shown in search results.', tone: 'off' }
    : { label: 'Published', next: 'Buyers can see it.', tone: 'live' };
}

export const UPLOAD_RULES = {
  photo: { types: ['image/jpeg', 'image/png', 'image/webp'], maxMb: 5, hint: 'JPG, PNG or WebP, up to 5 MB each.' },
  document: { types: ['application/pdf', 'image/jpeg', 'image/png'], maxMb: 10, hint: 'PDF, JPG or PNG, up to 10 MB each.' },
};

export function uploadError(kind: keyof typeof UPLOAD_RULES, file: { name: string; type: string; size: number }): string {
  const rule = UPLOAD_RULES[kind];
  if (!rule.types.includes(file.type)) return `${file.name} is not an accepted file type. ${rule.hint}`;
  if (file.size > rule.maxMb * 1024 * 1024) return `${file.name} is larger than ${rule.maxMb} MB.`;
  if (!file.size) return `${file.name} is empty.`;
  return '';
}
