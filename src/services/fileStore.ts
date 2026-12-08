/** Uploaded files, kept in IndexedDB. Callers decide who may read them. */
import { newId, ServiceError } from './db';

const memory = new Map<string, Blob>();
let opening: Promise<IDBDatabase> | undefined;

function store(mode: IDBTransactionMode) {
  opening ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('hmip.files', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
  return opening.then((database) => database.transaction('files', mode).objectStore('files'));
}

const done = <T>(request: IDBRequest<T>) =>
  new Promise<T>((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

const hasIndexedDb = typeof indexedDB !== 'undefined';

/** Checks the file really is what its name claims. */
async function matchesType(file: Blob): Promise<boolean> {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const text = String.fromCharCode(...bytes);
  if (file.type === 'image/jpeg') return bytes[0] === 0xff && bytes[1] === 0xd8;
  if (file.type === 'image/png') return text.slice(1, 4) === 'PNG';
  if (file.type === 'image/webp') return text.slice(0, 4) === 'RIFF' && text.slice(8, 12) === 'WEBP';
  if (file.type === 'application/pdf') return text.startsWith('%PDF');
  return false;
}

export const fileStore = {
  async put(file: File): Promise<string> {
    if (!(await matchesType(file))) throw new ServiceError(`${file.name} could not be read as a ${file.type.split('/')[1]?.toUpperCase()} file.`);
    const id = newId();
    try {
      if (hasIndexedDb) await done((await store('readwrite')).put(file, id));
      else memory.set(id, file);
    } catch {
      throw new ServiceError('This device has run out of storage space.');
    }
    return id;
  },
  async get(id: string): Promise<Blob | undefined> {
    // Seeded records point at placeholder documents.
    if (id.startsWith('seed:')) return new Blob(['Sample supporting document for development.'], { type: 'text/plain' });
    return hasIndexedDb ? done<Blob | undefined>((await store('readonly')).get(id)) : memory.get(id);
  },
  async remove(id: string) {
    if (hasIndexedDb) await done((await store('readwrite')).delete(id));
    else memory.delete(id);
  },
  async clear() {
    if (hasIndexedDb) await done((await store('readwrite')).clear());
    else memory.clear();
  },
};
