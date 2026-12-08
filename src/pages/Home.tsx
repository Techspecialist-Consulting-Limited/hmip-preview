import { Button, Link } from '@nigerian-design-system/react';
import { guides } from '../data/guides';
import { organisations, ORGANISATION_GROUPS } from '../data/organisations';
import { publications } from '../data/publications';
import { indicators } from '../data/statistics';
import { HOMES } from '../domain/listing';
import { listingService } from '../services/listingService';
import { AffordabilityFinder } from '../ui/AffordabilityFinder';
import { useAsync, usePageTitle } from '../ui/hooks';
import { IndicatorTable } from '../ui/IndicatorTable';
import { Photo } from '../ui/Photo';
import { PropertyGrid } from '../ui/PropertyCard';
import { PropertySearch } from '../ui/PropertySearch';

const HEADLINE_INDICATORS = ['deficit', 'urban', 'urban-growth', 'slums'];

export function Home() {
  usePageTitle();
  const forSale = useAsync(() => listingService.search({ transaction: 'For sale', type: HOMES }), 'featured');
  // Lead with listings that have a photograph; the rest keep their newest-first order.
  const featured = forSale && [...forSale.data].sort((a, b) => b.photos.length - a.photos.length).slice(0, 3);

  return (
    <>
      <section className="h-hero" aria-labelledby="hero-title">
        <div className="nds-container">
          <div className="h-hero__intro">
            <h1 id="hero-title">Make informed housing decisions.</h1>
            <div>
              <p className="h-lead">
                Find properties, explore Nigeria’s housing market and understand your home financing options.
              </p>
              <Link href="/market" standalone>Explore the housing market</Link>
            </div>
          </div>
          <PropertySearch />
        </div>
        <Photo name="abuja" className="h-hero__photo" eager />
      </section>

      <section className="h-section nds-container" aria-labelledby="latest-title">
        <div className="h-section__head">
          <h2 id="latest-title">Homes for sale</h2>
          <Link href="/homes" standalone>All property listings</Link>
        </div>
        {featured && <PropertyGrid listings={featured} featured />}
      </section>

      <section className="h-band" aria-labelledby="market-title">
        <div className="nds-container h-split">
          <div>
            <h2 id="market-title">Nigeria’s housing market</h2>
            <p className="h-lead">More people are moving to cities, and homes have not kept pace.</p>
            <Link href="/market" standalone>All housing indicators</Link>
          </div>
          <IndicatorTable caption="Key indicators" rows={indicators.filter((i) => HEADLINE_INDICATORS.includes(i.id))} />
        </div>
      </section>

      <section className="h-section nds-container" aria-labelledby="afford-title">
        <div className="h-section__head">
          <h2 id="afford-title">What can you afford?</h2>
          <Link href="/finance#loans" standalone>Compare home loans</Link>
        </div>
        <AffordabilityFinder idPrefix="home" />
      </section>

      <section className="h-section nds-container h-thirds" aria-label="Guidance, research and directory">
        <div>
          <h2>Housing guidance</h2>
          <ul className="h-links">
            {guides.map((g) => (
              <li key={g.slug}>
                <a href={`/resources/${g.slug}`}>{g.title}</a>
                <p>{g.summary}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Research</h2>
          <ul className="h-links">
            {publications.map((p) => (
              <li key={p.url}>
                <a href={p.url} target="_blank" rel="noreferrer">{p.title}</a>
                <p>{p.publisher}, {p.year}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2>Directory</h2>
          <ul className="h-links">
            {ORGANISATION_GROUPS.map((group) => (
              <li key={group}>
                <a href={`/directory?group=${encodeURIComponent(group)}`}>{group}</a>
                <p>{organisations.filter((o) => o.group === group).map((o) => o.short).join(', ')}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="h-section nds-container" aria-labelledby="safe-title">
        <h2 id="safe-title">Before you pay for a property</h2>
        <p className="h-lead">A listing tells you four separate things. None of them guarantees who owns the property.</p>
        <dl className="h-checks-grid">
          <div><dt>Seller verified</dt><dd>HMIP has checked who is selling. Not the property.</dd></div>
          <div><dt>Property reviewed</dt><dd>HMIP has examined the documents, or is still doing so.</dd></div>
          <div><dt>Registry confirmed</dt><dd>Shown only when a land registry check has been recorded.</dd></div>
          <div><dt>Listing published</dt><dd>The advert meets HMIP’s publishing rules.</dd></div>
        </dl>
        <Link href="/resources/check-before-you-pay" standalone>How to check a property yourself</Link>
      </section>

      <section className="h-section nds-container" aria-labelledby="sell-title">
        <div className="h-sell">
          <div>
            <h2 id="sell-title">Selling or letting a property?</h2>
            <p>Owners, estate agents and developers can list through HMIP once their account is verified.</p>
          </div>
          <Button href="/sell">List a property</Button>
        </div>
      </section>
    </>
  );
}
