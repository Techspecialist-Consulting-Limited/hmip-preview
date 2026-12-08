import { formatNairaShort } from '../domain/format';
import { PROPERTY_CHECKS, sellerCheckLabel, type Listing } from '../domain/listing';

/** Neighbourhood, then state, without saying the same place twice. */
export const shortLocation = (l: Listing) => (l.neighbourhood === l.state ? l.state : `${l.neighbourhood}, ${l.state}`);

/** The one property card used across the app (FRS 2.1). */
export function PropertyCard({ listing: l }: { listing: Listing }) {
  const specs = [
    l.bedrooms && `${l.bedrooms} bed`,
    l.bathrooms && `${l.bathrooms} bath`,
    `${l.sizeSqm} m²`,
    l.completion === 'Under construction' && 'Under construction',
    l.availability === 'Under offer' && 'Under offer',
  ].filter(Boolean) as string[];

  return (
    <li className="h-card">
      {l.photos[0] ? (
        <img className="h-card__photo" src={l.photos[0].src} alt={l.photos[0].alt} width={960} height={720} loading="lazy" />
      ) : (
        <p className="h-card__photo h-card__nophoto">Photo not supplied</p>
      )}
      <div className="h-card__body">
        <p className="h-card__price">
          {formatNairaShort(l.price)} <span>{l.transaction === 'For rent' ? 'a year, to rent' : 'for sale'}</span>
        </p>
        <h3 className="h-card__title">
          <a href={`/homes/${l.id}`}>{l.title}</a>
        </h3>
        <p>{shortLocation(l)}</p>
        <ul className="h-card__specs">
          {specs.map((s) => <li key={s}>{s}</li>)}
        </ul>
        <dl className="h-card__checks">
          <dt>Seller</dt>
          <dd>{sellerCheckLabel(l)}</dd>
          <dt>Property</dt>
          <dd>{PROPERTY_CHECKS[l.propertyCheck].label}</dd>
        </dl>
      </div>
    </li>
  );
}

export function PropertyGrid({ listings, featured }: { listings: Listing[]; featured?: boolean }) {
  return (
    <ul className={featured ? 'h-cards h-cards--featured' : 'h-cards'}>
      {listings.map((l) => <PropertyCard key={l.id} listing={l} />)}
    </ul>
  );
}
