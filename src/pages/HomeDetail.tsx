import { Breadcrumb, Button, Link } from '@nigerian-design-system/react';
import { useParams } from 'react-router';
import { formatNaira } from '../domain/format';
import { isHome, PROPERTY_CHECKS, sellerCheckLabel, type Listing } from '../domain/listing';
import { isGone } from '../domain/property';
import { listingService } from '../services/listingService';
import { EnquiryForm } from '../ui/EnquiryForm';
import { Gallery } from '../ui/files';
import { Icon, type IconName } from '../ui/icons';
import { Initials } from '../ui/Initials';
import { date } from '../ui/form';
import { useAsync, usePageTitle } from '../ui/hooks';
import { offer, PropertyGrid, shortLocation } from '../ui/PropertyCard';
import { ReportListing } from '../ui/ReportListing';
import { NotFound } from './NotFound';

export function HomeDetail() {
  const { id = '' } = useParams();
  const found = useAsync(() => listingService.get(id), id);
  const listing = found?.data;
  const similar = useAsync(() => (listing ? listingService.search({ state: listing.state, transaction: listing.transaction }) : Promise.resolve(undefined)), `related-${id}-${listing?.id ?? ''}`);
  const related = similar?.data?.filter((l) => l.id !== listing?.id).slice(0, 3);
  usePageTitle(listing && `${listing.title}, ${listing.neighbourhood}`);

  if (!found) return <div className="h-page nds-container" aria-busy="true" />;
  if (!listing) return <NotFound />;
  if (isGone(listing.availability)) return <Gone listing={listing} />;

  const check = PROPERTY_CHECKS[listing.propertyCheck];
  const size = `${listing.sizeSqm.toLocaleString('en-NG')} m²`;
  const headline: [IconName, string, string | number | undefined][] = [
    ['bed', 'Bedrooms', listing.bedrooms],
    ['bath', 'Bathrooms', listing.bathrooms],
    ['toilet', 'Toilets', listing.toilets],
    ['area', listing.type === 'Land' ? 'Land size' : 'Floor area', size],
  ];
  const facts: [string, string | undefined][] = [
    ['Reference', listing.reference],
    ['Property type', listing.buildingType ? `${listing.type}, ${listing.buildingType.toLowerCase()}` : listing.type],
    ['Building stage', listing.completion],
    ['Availability', listing.availability],
    ['Neighbourhood', listing.neighbourhood],
    ['City', listing.city],
    ['Local government area', listing.lga],
    ['State', listing.state],
    ['Last updated', date(listing.updatedOn)],
  ];

  return (
    <article className="h-page nds-container">
      <Breadcrumb items={[{ label: 'Find a property', href: '/homes' }]} current={listing.title} />
      <header className="h-title">
        <div>
          <h1>{listing.title}</h1>
          <p className="h-lead">{shortLocation(listing)}</p>
        </div>
        <div className="h-title__price">
          <p className="h-price">
            {formatNaira(listing.price)}
            {listing.transaction === 'For rent' && <span className="h-card__period"> a year</span>}
          </p>
          <p className="h-muted">{offer(listing)}{listing.availability === 'Under offer' && '. Under offer'}</p>
        </div>
      </header>
      <p className="h-jump"><Button href="#enquire" fullWidth>Ask the seller</Button></p>
      <div className="h-detail">
        <div>
          <Gallery key={listing.id} photos={listing.photos} />
          <dl className="h-specs">
            {headline.filter(([, , v]) => v !== undefined).map(([icon, term, value]) => (
              <div key={term}>
                <dt><Icon name={icon} size={20} />{term}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <section aria-labelledby="about-title">
            <h2 id="about-title">About this property</h2>
            <p>{listing.description}</p>
          </section>
          {listing.amenities.length > 0 && (
            <section aria-labelledby="features-title">
              <h2 id="features-title">Features</h2>
              <ul className="h-features">{listing.amenities.map((a) => <li key={a}><Icon name="check" size={18} />{a}</li>)}</ul>
            </section>
          )}
          <section aria-labelledby="details-title">
            <h2 id="details-title">Details</h2>
            <dl className="h-facts h-facts--columns">
              {facts.filter(([, value]) => value).map(([term, value]) => (
                <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
              ))}
            </dl>
          </section>
          <ReportListing key={`report-${listing.id}`} listingId={listing.id} />
        </div>
        <aside className="h-side" aria-label="Enquiry, seller and checks">
          <section className="h-side__enquire" id="enquire">
            <h2>Ask the seller</h2>
            <div className="h-seller">
              <Initials name={listing.sellerName} />
              <p><strong>{listing.sellerName}</strong><span>{listing.sellerCategory}</span></p>
            </div>
            <EnquiryForm key={listing.id} listingId={listing.id} />
          </section>
          <section>
            <h2>What has been checked</h2>
            <ul className="h-checkrows">
              <li>
                <details>
                  <summary>{sellerCheckLabel(listing)}</summary>
                  <p>HMIP has checked who is selling. This is not a check on the property.</p>
                </details>
              </li>
              <li>
                <details>
                  <summary>{check.label}</summary>
                  <p>{check.meaning}</p>
                </details>
              </li>
            </ul>
            <p className="h-note">Listing approval does not guarantee property ownership. Always carry out independent ownership checks before paying. <a className="nds-link" href="/resources/check-before-you-pay">What to check</a></p>
          </section>
          {listing.transaction === 'For sale' && isHome(listing.type) && (
            <section>
              <h2>Estimate your repayments</h2>
              <p>See what a home loan for this price could cost each month.</p>
              <Button href={`/finance?price=${listing.price}#repayment`} variant="outline" fullWidth>Estimate monthly repayments</Button>
            </section>
          )}
        </aside>
      </div>
      {related && related.length > 0 && (
        <section className="h-related" aria-labelledby="related-title">
          <h2 id="related-title">More properties in {listing.state}</h2>
          <PropertyGrid listings={related} featured />
        </section>
      )}
    </article>
  );
}

function Gone({ listing }: { listing: Listing }) {
  return (
    <div className="h-page nds-container h-prose">
      <h1>This property has been {listing.availability.toLowerCase()}</h1>
      <p className="h-lead">{listing.title}, {shortLocation(listing)} ({listing.reference}) is no longer available.</p>
      <p><Button href={`/homes?transaction=${encodeURIComponent(listing.transaction)}&state=${encodeURIComponent(listing.state)}`}>See other properties in {listing.state}</Button></p>
      <Link href="/account/enquiries" standalone>My enquiries</Link>
    </div>
  );
}
