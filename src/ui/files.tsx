/** Showing and choosing uploaded files. */
import { Select } from './Select';
import { Button } from '@nigerian-design-system/react';
import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { DOCUMENT_KINDS, UPLOAD_RULES, type SupportingDocument } from '../domain/property';
import { fileStore } from '../services/fileStore';
import { Problem, useAction } from './form';

/** An image from the public folder, or one the seller uploaded ("file:…"). */
export function StoredImage({ src, alt, ...rest }: ImgHTMLAttributes<HTMLImageElement> & { src: string; alt: string }) {
  const stored = src.startsWith('file:');
  const [url, setUrl] = useState(stored ? '' : src);
  useEffect(() => {
    if (!stored) return setUrl(src);
    let object = '';
    let live = true;
    fileStore.get(src.slice(5)).then((blob) => {
      if (live && blob) setUrl((object = URL.createObjectURL(blob)));
    });
    return () => {
      live = false;
      if (object) URL.revokeObjectURL(object);
    };
  }, [src, stored]);
  return <img {...rest} src={url || undefined} alt={alt} />;
}

export async function openBlob(load: () => Promise<Blob | undefined>) {
  const blob = await load();
  if (!blob) return;
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement('a'), { href: url, target: '_blank', rel: 'noreferrer' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

const size = (bytes: number) => (bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`);

/** A visible button over a real file input, so it works with a keyboard. */
function FileButton({ id, label, accept, multiple, describedBy, onFiles }: { id: string; label: string; accept: string[]; multiple?: boolean; describedBy: string; onFiles: (files: File[]) => void }) {
  return (
    <span className="h-file">
      <input
        id={id}
        type="file"
        accept={accept.join(',')}
        multiple={multiple}
        aria-describedby={describedBy}
        onChange={(e) => {
          onFiles([...(e.target.files ?? [])]);
          e.target.value = '';
        }}
      />
      <label htmlFor={id} className="nds-button nds-button--outline nds-button--md">{label}</label>
    </span>
  );
}

export function PhotoUploader({ photos, onAdd, onRemove, onCover, error }: {
  photos: { src: string; alt: string }[];
  onAdd: (file: File) => Promise<void>;
  onRemove: (src: string) => Promise<void>;
  onCover: (src: string) => void;
  error?: string;
}) {
  const { problem, busy, run } = useAction();
  return (
    <fieldset className="h-upload">
      <legend>Photographs</legend>
      <p id="photos-hint" className="h-note">{UPLOAD_RULES.photo.hint} The first photograph is the main picture.</p>
      {photos.length > 0 && (
        <ul className="h-thumbs">
          {photos.map((p, i) => (
            <li key={p.src}>
              <StoredImage src={p.src} alt={`Photograph ${i + 1}${i === 0 ? ', main picture' : ''}`} />
              <div>
                {i === 0 ? <span className="h-muted">Main picture</span> : <button type="button" className="h-linkbutton" onClick={() => run(() => onCover(p.src))}>Make main<span className="nds-sr-only"> photograph {i + 1}</span></button>}
                <button type="button" className="h-linkbutton" onClick={() => run(() => onRemove(p.src))}>Remove<span className="nds-sr-only"> photograph {i + 1}</span></button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <FileButton id="photos" label={busy ? 'Adding…' : 'Add photographs'} accept={UPLOAD_RULES.photo.types} multiple describedBy="photos-hint" onFiles={(files) => run(async () => { for (const f of files) await onAdd(f); })} />
      <Problem message={problem || error || ''} />
    </fieldset>
  );
}

export function DocumentList({ documents, open, onRemove }: { documents: SupportingDocument[]; open: (id: string) => Promise<Blob | undefined>; onRemove?: (id: string) => void }) {
  if (!documents.length) return null;
  return (
    <ul className="h-files">
      {documents.map((d) => (
        <li key={d.id}>
          <div>
            <strong>{d.name}</strong>
            <span className="h-muted">{d.kind}, {size(d.size)}</span>
          </div>
          <button type="button" className="h-linkbutton" onClick={() => openBlob(() => open(d.id))}>View<span className="nds-sr-only"> {d.name}</span></button>
          {onRemove && <button type="button" className="h-linkbutton" onClick={() => onRemove(d.id)}>Remove<span className="nds-sr-only"> {d.name}</span></button>}
        </li>
      ))}
    </ul>
  );
}

export function DocumentUploader({ documents, kinds = DOCUMENT_KINDS, hint, onAdd, onRemove, open, error }: {
  documents: SupportingDocument[];
  kinds?: string[];
  hint: string;
  onAdd: (file: File, kind: string) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  open: (id: string) => Promise<Blob | undefined>;
  error?: string;
}) {
  const [kind, setKind] = useState(kinds[0]!);
  const { problem, busy, run } = useAction();
  return (
    <fieldset className="h-upload">
      <legend>Supporting documents</legend>
      <p id="documents-hint" className="h-note">{hint} Only you and HMIP can see them. {UPLOAD_RULES.document.hint}</p>
      <DocumentList documents={documents} open={open} onRemove={(id) => run(() => onRemove(id))} />
      <div className="h-upload__add">
        <Select id="document-kind" name="document-kind" label="Kind of document" value={kind} onChange={(e) => setKind(e.target.value)}>
          {kinds.map((k) => <option key={k}>{k}</option>)}
        </Select>
        <FileButton id="documents" label={busy ? 'Adding…' : 'Add document'} accept={UPLOAD_RULES.document.types} describedBy="documents-hint" onFiles={(files) => run(async () => { for (const f of files) await onAdd(f, kind); })} />
      </div>
      <Problem message={problem || error || ''} />
    </fieldset>
  );
}

/** Large picture with a row of the others to choose from. */
export function Gallery({ photos }: { photos: { src: string; alt: string }[] }) {
  const [index, setIndex] = useState(0);
  const current = photos[index] ?? photos[0];
  if (!current) return null;
  return (
    <div className="h-gallery">
      <StoredImage className="h-gallery__main" src={current.src} alt={current.alt} width={1200} height={900} />
      {photos.length > 1 && (
        <ul>
          {photos.map((p, i) => (
            <li key={p.src}>
              <Button type="button" variant="tertiary" aria-current={i === index} aria-label={`Show picture ${i + 1} of ${photos.length}`} onClick={() => setIndex(i)}>
                <StoredImage src={p.src} alt="" width={120} height={90} />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
