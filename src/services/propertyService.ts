/** A seller's own properties. Every call checks who is signed in and owns the record. */
import {
  availabilityOptions,
  canDelete,
  canDiscard,
  canEdit,
  canSubmit,
  cleanDetails,
  firstIncompleteStep,
  MAX_DOCUMENTS,
  MAX_PHOTOS,
  STEPS,
  uploadError,
  type Availability,
  type PropertyDetails,
  type PropertyRecord,
} from '../domain/property';
import { db, newId, now, ServiceError, signedIn, type Db } from './db';
import { fileStore } from './fileStore';

function verifiedSeller() {
  const seller = signedIn('seller');
  if (seller.verification !== 'verified') throw new ServiceError('Your account must be verified before you can list a property.');
  return seller;
}

function own(data: Db, id: string): PropertyRecord {
  const sellerId = signedIn('seller').id;
  const record = data.properties.find((p) => p.id === id && p.sellerId === sellerId);
  if (!record) throw new ServiceError('That property is not in your account.');
  return record;
}

function editable(data: Db, id: string): PropertyRecord {
  verifiedSeller();
  const record = own(data, id);
  if (!canEdit(record)) throw new ServiceError('This property cannot be changed while HMIP is reviewing it.');
  return record;
}

/** Any change to an approved version has to be reviewed again. */
function touch(record: PropertyRecord) {
  if (record.review.status === 'approved') record.review.status = 'draft';
  record.updatedOn = now();
}

/** The same answers, whatever order they were entered in. */
const answers = (d: PropertyDetails) => JSON.stringify(Object.entries(cleanDetails(d)).filter(([, v]) => v !== undefined).sort(([a], [b]) => a.localeCompare(b)));

export const propertyService = {
  mine(): PropertyRecord[] {
    const sellerId = signedIn('seller').id;
    return db.read().properties.filter((p) => p.sellerId === sellerId).sort((a, b) => b.updatedOn.localeCompare(a.updatedOn));
  },

  get(id: string): PropertyRecord | undefined {
    const sellerId = signedIn('seller').id;
    return db.read().properties.find((p) => p.id === id && p.sellerId === sellerId);
  },

  /** Starts a draft. */
  create(details: PropertyDetails, availability: Availability = 'Available'): string {
    const seller = verifiedSeller();
    return db.update((data) => {
      const number = Math.max(200, ...data.properties.map((p) => Number(p.reference.split('-')[1]))) + 1;
      const record: PropertyRecord = {
        id: newId(),
        reference: `HMIP-${String(number).padStart(6, '0')}`,
        sellerId: seller.id,
        details: { ...details, photos: [] },
        documents: [],
        availability,
        review: { status: 'draft' },
        publication: 'unpublished',
        createdOn: now(),
        updatedOn: now(),
      };
      data.properties.push(record);
      return record.id;
    });
  },

  /** Saves the working copy. Photographs are changed through their own calls. */
  save(id: string, details: PropertyDetails, availability?: Availability) {
    db.update((data) => {
      const record = editable(data, id);
      const next = cleanDetails({ ...details, photos: record.details.photos });
      const same = answers(next) === answers(record.details);
      record.details = next;
      // Before first publication availability is simply part of the draft.
      if (availability && !record.live) record.availability = availability;
      if (!same) touch(record);
    });
  },

  async addPhoto(id: string, file: File) {
    const record = editable(db.read(), id);
    const problem = uploadError('photo', file);
    if (problem) throw new ServiceError(problem);
    if (record.details.photos.length >= MAX_PHOTOS) throw new ServiceError(`You can add up to ${MAX_PHOTOS} photographs.`);
    const fileId = await fileStore.put(file);
    db.update((data) => {
      const r = editable(data, id);
      r.details.photos.push({ src: `file:${fileId}`, alt: `Photograph ${r.details.photos.length + 1} of the property` });
      touch(r);
    });
  },

  async addDocument(id: string, file: File, kind: string) {
    const record = editable(db.read(), id);
    const problem = uploadError('document', file);
    if (problem) throw new ServiceError(problem);
    if (record.documents.length >= MAX_DOCUMENTS) throw new ServiceError(`You can add up to ${MAX_DOCUMENTS} documents.`);
    const fileId = await fileStore.put(file);
    db.update((data) => {
      const r = editable(data, id);
      r.documents.push({ id: fileId, name: file.name, type: file.type, size: file.size, kind });
      touch(r);
    });
  },

  async removePhoto(id: string, src: string) {
    const unused = db.update((data) => {
      const record = editable(data, id);
      record.details.photos = record.details.photos.filter((p) => p.src !== src);
      touch(record);
      // The published version may still be showing it.
      return !record.live?.details.photos.some((p) => p.src === src);
    });
    if (unused && src.startsWith('file:')) await fileStore.remove(src.slice(5));
  },

  makeCover(id: string, src: string) {
    db.update((data) => {
      const record = editable(data, id);
      record.details.photos.sort((a, b) => Number(b.src === src) - Number(a.src === src));
      touch(record);
    });
  },

  async removeDocument(id: string, documentId: string) {
    db.update((data) => {
      const record = editable(data, id);
      if (!record.documents.some((d) => d.id === documentId)) throw new ServiceError('That document is not attached.');
      record.documents = record.documents.filter((d) => d.id !== documentId);
      touch(record);
    });
    await fileStore.remove(documentId);
  },

  submit(id: string, response = '') {
    db.update((data) => {
      verifiedSeller();
      const record = own(data, id);
      if (!canSubmit(record)) throw new ServiceError('There is nothing to send for review.');
      const incomplete = firstIncompleteStep(record.details, record.documents);
      if (incomplete) throw new ServiceError(`Finish “${STEPS[incomplete - 1]}” before sending.`);
      if (record.review.status === 'info-requested' && !response.trim()) throw new ServiceError('Reply to HMIP’s request before sending.');
      record.details = cleanDetails(record.details);
      record.review = { status: 'submitted', response: response.trim() || undefined, submittedOn: now() };
      record.check = 'documents-submitted';
      // Sending it again is how a seller asks for it to go back online.
      if (record.publication === 'withdrawn') record.publication = 'unpublished';
      record.updatedOn = now();
      data.audit.unshift({ on: now(), subject: record.id, action: 'Seller sent the property for review', note: response.trim() || undefined });
    });
  },

  /** Availability changes show at once: it is the seller's fact to state. */
  setAvailability(id: string, availability: Availability) {
    db.update((data) => {
      verifiedSeller();
      const record = own(data, id);
      if (!record.live || record.publication === 'removed') throw new ServiceError('Availability can be changed once the property is published.');
      if (!availabilityOptions(record.live.details.transaction).includes(availability)) throw new ServiceError('Choose an availability from the list.');
      record.availability = availability;
      record.live.updatedOn = now();
      record.updatedOn = now();
      data.audit.unshift({ on: now(), subject: record.id, action: `Seller set availability to ${availability}` });
    });
  },

  /** Takes a published property offline. Publishing again needs a review. */
  withdraw(id: string) {
    db.update((data) => {
      const record = own(data, id);
      if (record.publication !== 'published') throw new ServiceError('This property is not published.');
      record.publication = 'withdrawn';
      record.updatedOn = now();
      data.audit.unshift({ on: now(), subject: record.id, action: 'Seller took the listing offline' });
    });
  },

  /** Returns the working copy to the version buyers see. */
  discardChanges(id: string) {
    db.update((data) => {
      verifiedSeller();
      const record = own(data, id);
      if (!canDiscard(record)) throw new ServiceError('There are no changes to discard.');
      record.details = structuredClone(record.live!.details);
      record.check = record.live!.check;
      record.review = { status: 'approved' };
      record.updatedOn = now();
      data.audit.unshift({ on: now(), subject: record.id, action: 'Seller discarded unpublished changes' });
    });
  },

  async remove(id: string) {
    const files = db.update((data) => {
      const record = own(data, id);
      if (!canDelete(record)) throw new ServiceError('Only a draft that has never been published can be deleted.');
      data.properties = data.properties.filter((p) => p.id !== id);
      return [...record.details.photos.filter((p) => p.src.startsWith('file:')).map((p) => p.src.slice(5)), ...record.documents.map((d) => d.id)];
    });
    await Promise.all(files.map(fileStore.remove));
  },

  /** A restricted document, for its owner only. */
  async openDocument(documentId: string): Promise<Blob> {
    const account = signedIn('seller');
    const records = db.read().properties.filter((p) => p.sellerId === account.id);
    const owned = [...(account.profile?.documents ?? []), ...records.flatMap((r) => r.documents)].some((d) => d.id === documentId);
    const file = owned ? await fileStore.get(documentId) : undefined;
    if (!file) throw new ServiceError('That document is not available.');
    return file;
  },
};
