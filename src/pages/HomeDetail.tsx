import { Breadcrumb, Button } from '@nigerian-design-system/react';
import { useParams } from 'react-router';
import { propertyPhotoCredit } from '../data/photos';
import { formatNaira } from '../domain/format';
import { isHome, PROPERTY_CHECKS, sellerCheckLabel } from '../domain/listing';
import { listingService } from '../services/listingService';
import { EnquiryForm } from '../ui/EnquiryForm';
import { useAsync, usePageTitle } from '../ui/hooks';
import { NotFound } from './NotFound';

const date = (iso: string) => new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' });

export function HomeDetail() {
  const { id = '' } = useParams();
  const found = useAsync(() => listingService.get(id), id);
  const listing = found?.data;
  usePageTitle(listing && `${listing.title}, ${listing.neighbourhood}`);

  if (!found) return <div className="h-page nds-container" aria-busy="true" />;
  if (!listing) return <NotFound />;

  const allFacts: [string, string | number | undefined][] = [
    ['Reference', listing.reference],
    ['Property type', listing.buildingType ? `${listing.type}, ${listing.buildingType.toLowerCase()}` : listing.type],
    ['Bedrooms', listing.bedrooms],
    ['Bathrooms', listing.bathrooms],
    ['Toilets', listing.toilets],
    [listing.type === 'Land' ? 'Land size' : 'Floor area', `${listing.sizeSqm} m²`],
    ['Stage', listing.completion],
    ['Availability', listing.availability],
    ['Last updated', date(listing.updatedOn)],
  ];
  const check = PROPERTY_CHECKS[listing.propertyCheck];

  return (
    <article className="h-page nds-container">
      <Breadcrumb items={[{ label: 'Find a property', href: '/homes' }]} current={listing.title} />
      <div className="h-detail">
        <div>
          <h1>{listing.title}</h1>
          <p className="h-lead">
            {[...new Set([listing.neighbourhood, listing.city, `${listing.lga} LGA`, listing.state])].join(', ')}
          </p>
          {listing.photos.map((p) => (
            <figure key={p.src} className="h-photo h-detail__photo">
              <img src={p.src} alt={p.alt} width={960} height={720} />
              <figcaption>
                Illustrative photo:{' '}
                <a href={propertyPhotoCredit.page} target="_blank" rel="noreferrer">
                  {propertyPhotoCredit.author}, {propertyPhotoCredit.licence}
                </a>
                , {propertyPhotoCredit.note}
              </figcaption>
            </figure>
          ))}
          <p>{listing.description}</p>
          <dl className="h-facts">
            {allFacts.filter(([, value]) => value !== undefined).map(([term, value]) => (
              <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          {listing.amenities.length > 0 && (
            <>
              <h2 className="h-subheading">Features</h2>
              <ul>{listing.amenities.map((a) => <li key={a}>{a}</li>)}</ul>
            </>
          )}
        </div>
        <aside className="h-aside" aria-label="Price, seller and checks">
          <p className="h-detail__price">
            {formatNaira(listing.price)}
            <span>{listing.transaction === 'For rent' ? ' a year, to rent' : ' for sale'}</span>
          </p>
          {listing.transaction === 'For sale' && isHome(listing.type) && (
            <Button href={`/finance?price=${listing.price}`} fullWidth>Work out repayments</Button>
          )}
          <h2>Enquire</h2>
          <EnquiryForm key={listing.id} listingId={listing.id} />
          <h2>Seller</h2>
          <p>{listing.sellerName}, {listing.sellerCategory.toLowerCase()}</p>
          <p><strong>{sellerCheckLabel(listing)}</strong></p>
          <h2>Property checks</h2>
          <p><strong>{check.label}</strong></p>
          <p>{check.meaning}</p>
          <p className="h-note">Have a lawyer verify the title and inspect the property before you pay.</p>
        </aside>
      </div>
    </article>
  );
}
