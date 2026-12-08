import { Breadcrumb, Button, Link } from '@nigerian-design-system/react';
import { useParams } from 'react-router';
import { formatNaira } from '../domain/format';
import { isHome, PROPERTY_CHECKS, sellerCheckLabel, type Listing } from '../domain/listing';
import { isGone } from '../domain/property';
import { listingService } from '../services/listingService';
import { EnquiryForm } from '../ui/EnquiryForm';
import { Gallery } from '../ui/files';
import { date } from '../ui/form';
import { useAsync, usePageTitle } from '../ui/hooks';
import { offer, shortLocation } from '../ui/PropertyCard';
import { ReportListing } from '../ui/ReportListing';
import { NotFound } from './NotFound';

export function HomeDetail() {
  const { id = '' } = useParams();
  const found = useAsync(() => listingService.get(id), id);
  const listing = found?.data;
  usePageTitle(listing && `${listing.title}, ${listing.neighbourhood}`);

  if (!found) return <div className="h-page nds-container" aria-busy="true" />;
  if (!listing) return <NotFound />;
  if (isGone(listing.availability)) return <Gone listing={listing} />;

  const check = PROPERTY_CHECKS[listing.propertyCheck];
  const size = `${listing.sizeSqm.toLocaleString('en-NG')} m²`;
  const headline: [string, string | number | undefined][] = [
    ['Bedrooms', listing.bedrooms],
    ['Bathrooms', listing.bathrooms],
    ['Toilets', listing.toilets],
    [listing.type === 'Land' ? 'Land size' : 'Floor area', size],
  ];
  const facts: [string, string | undefined][] = [
    ['Reference', listing.reference],
    ['Property type', listing.buildingType ? `${listing.type}, ${listing.buildingType.toLowerCase()}` : listing.type],
    ['Transaction', listing.transaction],
    ['Stage', listing.completion],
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
          <p className="h-price">{formatNaira(listing.price)}</p>
          <p className="h-muted">{offer(listing)}{listing.availability === 'Under offer' && '. Under offer'}</p>
        </div>
      </header>
      <p className="h-jump"><Button href="#enquire" fullWidth>Ask the seller</Button></p>
      <div className="h-detail">
        <div>
          <Gallery key={listing.id} photos={listing.photos} />
          <dl className="h-figures">
            {headline.filter(([, v]) => v !== undefined).map(([term, value]) => (
              <div key={term}><dt>{term}</dt><dd>{value}</dd></div>
            ))}
          </dl>
          <section aria-labelledby="about-title">
            <h2 id="about-title">About this property</h2>
            <p>{listing.description}</p>
          </section>
          {listing.amenities.length > 0 && (
            <section aria-labelledby="features-title">
              <h2 id="features-title">Features</h2>
              <ul className="h-features">{listing.amenities.map((a) => <li key={a}>{a}</li>)}</ul>
            </section>
          )}
          <section aria-labelledby="details-title">
            <h2 id="details-title">Details</h2>
            <dl className="h-facts">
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
            <EnquiryForm key={listing.id} listingId={listing.id} />
          </section>
          <section>
            <h2>Seller</h2>
            <p><strong>{listing.sellerName}</strong><br />{listing.sellerCategory}</p>
            <p>{sellerCheckLabel(listing)}. HMIP checked who is selling, not the property.</p>
          </section>
          <section>
            <h2>Property checks</h2>
            <p><strong>{check.label}</strong></p>
            <p>{check.meaning}</p>
            <p className="h-note">Have a lawyer verify the title and inspect the property before you pay. <a className="nds-link" href="/resources/check-before-you-pay">What to check</a></p>
          </section>
          {listing.transaction === 'For sale' && isHome(listing.type) && (
            <section>
              <h2>Paying for it</h2>
              <Button href={`/finance?price=${listing.price}`} variant="outline" fullWidth>Work out repayments</Button>
            </section>
          )}
        </aside>
      </div>
    </article>
  );
}

function Gone({ listing }: { listing: Listing }) {
  return (
    <div className="h-page nds-container h-prose">
      <h1>This property has been {listing.availability.toLowerCase()}</h1>
      <p className="h-lead">{listing.title}, {shortLocation(listing)} ({listing.reference}) is no longer available.</p>
      <p><Button href={`/homes?transaction=${encodeURIComponent(listing.transaction)}&state=${encodeURIComponent(listing.state)}`}>See others in {listing.state}</Button></p>
      <Link href="/account/enquiries" standalone>My enquiries</Link>
    </div>
  );
}
