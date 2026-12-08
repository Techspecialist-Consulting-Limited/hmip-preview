import { photos } from '../data/photos';

export function Photo({ name, className = '', eager }: { name: keyof typeof photos; className?: string; eager?: boolean }) {
  const photo = photos[name];
  return (
    <figure className={`h-photo ${className}`}>
      <img src={photo.src} alt={photo.alt} width={1280} height={960} loading={eager ? 'eager' : 'lazy'} />
      <figcaption>
        {photo.place}. Photo: <a href={photo.page} target="_blank" rel="noreferrer">{photo.author}, {photo.licence}</a>
      </figcaption>
    </figure>
  );
}
