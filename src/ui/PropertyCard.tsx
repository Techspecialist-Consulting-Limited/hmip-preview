import { formatNairaWords } from '../domain/format';
import { Reveal } from './motion';
import { PROPERTY_CHECKS, sellerCheckLabel, type Listing } from '../domain/listing';
import { StoredImage } from './files';

/** Neighbourhood, then state, without saying the same place twice. */
export const shortLocation = (l: { neighbourhood: string; state: string }) => (l.neighbourhood === l.state ? l.state : `${l.neighbourhood}, ${l.state}`);

/** Property type and transaction in one phrase, such as "House for sale". */
export const offer = (l: Pick<Listing, 'type' | 'transaction'>) =>
  `${l.type === 'Commercial property' ? 'Commercial' : l.type} ${l.transaction === 'For rent' ? 'for rent' : 'for sale'}`;

/** The property check as a short line that reads on its own. */
export const propertyLine = (check: Listing['propertyCheck']) => {
  const { label } = PROPERTY_CHECKS[check];
  return label.startsWith('Property') ? label : `Property: ${label}`;
};

/** The one property card used across the app (FRS 2.1). */
export function PropertyCard({ listing: l, showOffer = true }: { listing: Listing; showOffer?: boolean }) {
  const specs = [
    l.bedrooms && `${l.bedrooms} bed`,
    l.bathrooms && `${l.bathrooms} bath`,
    `${l.sizeSqm.toLocaleString('en-NG')} m²`,
    l.completion === 'Under construction' && 'Under construction',
  ].filter(Boolean) as string[];
  const cover = l.photos[0];

  return (
    <li className="h-card">
      <div className="h-card__media">
        {cover ? <StoredImage className="h-card__photo" src={cover.src} alt={cover.alt} width={1200} height={900} loading="lazy" /> : <div className="h-card__photo" />}
        {l.availability !== 'Available' && <p className="h-card__flag">{l.availability}</p>}
      </div>
      <div className="h-card__body">
        <p className="h-card__price">
          {formatNairaWords(l.price)}
          {l.transaction === 'For rent' && <span className="h-card__period"> a year</span>}
        </p>
        {showOffer && <p className="h-card__offer">{offer(l)}</p>}
        <h3 className="h-card__title">
          <a href={`/homes/${l.id}`}>{l.title}</a>
        </h3>
        <p className="h-card__place">{shortLocation(l)}</p>
        <ul className="h-card__specs">
          {specs.map((s) => <li key={s}>{s}</li>)}
        </ul>
        <ul className="h-card__checks">
          <li>{sellerCheckLabel(l)}</li>
          <li>{propertyLine(l.propertyCheck)}</li>
        </ul>
      </div>
    </li>
  );
}

export function PropertyGrid({ listings, featured }: { listings: Listing[]; featured?: boolean }) {
  return (
    <Reveal as="ul" stagger className={featured ? 'h-cards h-cards--featured' : 'h-cards'}>
      {listings.map((l) => <PropertyCard key={l.id} listing={l} showOffer={!featured} />)}
    </Reveal>
  );
}
