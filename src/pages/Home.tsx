import { Button, Link } from '@nigerian-design-system/react';
import { guides } from '../data/guides';
import { organisations, ORGANISATION_GROUPS } from '../data/organisations';
import { publications } from '../data/publications';
import { indicators } from '../data/statistics';
import { HOMES } from '../domain/listing';
import { listingService } from '../services/listingService';
import { AffordabilityFinder } from '../ui/AffordabilityFinder';
import { useAsync, useMediaQuery, usePageTitle } from '../ui/hooks';
import { IndicatorTable } from '../ui/IndicatorTable';
import { Photo } from '../ui/Photo';
import { PropertyGrid } from '../ui/PropertyCard';
import { PropertySearch } from '../ui/PropertySearch';

const HEADLINE_INDICATORS = ['deficit', 'urban', 'urban-growth', 'slums'];

export function Home() {
  usePageTitle();
  const forSale = useAsync(() => listingService.search({ transaction: 'For sale', type: HOMES }), 'featured');
  const featured = forSale?.data.slice(0, 3);
  // The photograph balances the wide layout. Small screens go straight to the search.
  const wide = useMediaQuery('(min-width: 1024px)');

  return (
    <>
      <section className="h-hero nds-container" aria-labelledby="hero-title">
        <div className="h-hero__top">
          <div>
            <h1 id="hero-title">Your guide to housing in Nigeria.</h1>
            <p className="h-lead">Find properties, explore housing data and understand your home financing options.</p>
            <PropertySearch />
          </div>
          {wide && <Photo name="abuja" className="h-hero__photo" eager />}
        </div>
        <ul className="h-services">
          <li>
            <a href="/market">Housing market data</a>
            <p>Housing need, population growth and living conditions.</p>
          </li>
          <li>
            <a href="/finance">Home loans</a>
            <p>See what you can afford and compare loans.</p>
          </li>
        </ul>
      </section>

      {featured && featured.length > 0 && (
        <section className="h-section nds-container" aria-labelledby="latest-title">
          <div className="h-section__head">
            <h2 id="latest-title">Homes for sale</h2>
            <Link href="/homes" standalone>All properties</Link>
          </div>
          <PropertyGrid listings={featured} featured />
        </section>
      )}

      <section className="h-band" aria-labelledby="market-title">
        <div className="nds-container h-split">
          <div>
            <h2 id="market-title">Nigeria’s housing market</h2>
            <p className="h-lead">Explore data on housing needs, population growth and living conditions across Nigeria.</p>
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
        <p className="h-lead">HMIP records four separate checks. HMIP does not guarantee who owns any property.</p>
        <dl className="h-checks-grid">
          <div><dt>Seller verification</dt><dd>HMIP has checked who is selling. This is not a check on the property.</dd></div>
          <div><dt>Property review</dt><dd>The listing says whether HMIP is still examining the documents or has finished.</dd></div>
          <div><dt>Registry confirmation</dt><dd>Shown only when a check with the land registry has been recorded.</dd></div>
          <div><dt>Publication approval</dt><dd>HMIP has approved the advert. This does not confirm ownership.</dd></div>
        </dl>
        <Link href="/resources/check-before-you-pay" standalone>How to check a property yourself</Link>
      </section>

      <section className="h-section nds-container" aria-labelledby="sell-title">
        <div className="h-sell">
          <div>
            <h2 id="sell-title">Selling or renting out a property?</h2>
            <p>Property owners, estate agents and developers can list once HMIP has verified their account.</p>
          </div>
          <Button href="/sell">List a property</Button>
        </div>
      </section>
    </>
  );
}
