import { Link as RouterLink } from 'react-router';
import { photos } from '../data/photos';
import { loanProgrammes } from '../data/loanProgrammes';
import { ahcn } from '../data/market/ahcn';
import { indicatorById } from '../data/market/indicators';
import { publications } from '../data/publications';
import { REPORTS } from '../data/reports';
import { formatNairaShort } from '../domain/format';
import { formatValue, latest } from '../domain/indicators';
import { HOMES } from '../domain/listing';
import { formatMeasure, ranked, resolve, rowsFor } from '../domain/tables';
import { dataService } from '../services/dataService';
import { listingService } from '../services/listingService';
import { AffordabilityFinder } from '../ui/AffordabilityFinder';
import { Bars, LineChart } from '../ui/charts';
import { useAsync, usePageTitle } from '../ui/hooks';
import { CountUp, Reveal } from '../ui/motion';
import { Photo } from '../ui/Photo';
import { PropertyGrid } from '../ui/PropertyCard';
import { PropertySearch } from '../ui/PropertySearch';

const SERVICES = [
  ['/homes', 'Find a property', 'Homes for sale and rent from verified sellers.'],
  ['/market', 'Housing market data', 'Figures, asking prices and datasets to explore and download.'],
  ['/finance', 'Home loans', 'Work out what you can afford and compare loans.'],
  ['/resources', 'Guides and research', 'How to buy safely, and reports on housing in Nigeria.'],
] as const;

const FIGURES = [
  ['deficit', 'Homes Nigeria lacks (estimated deficit)'],
  ['own', 'Households that own their home'],
  ['urban-share', 'People living in urban areas'],
  ['electricity', 'People with electricity'],
] as const;

const STEPS = [
  ['/homes', 'Find a property', 'Search listings and compare asking prices.'],
  ['/finance', 'Check what you can afford', 'Enter your income and savings.'],
  ['/finance#loans', 'Choose a home loan', 'Compare the loans and how to apply.'],
  ['/resources/check-before-you-pay', 'Check the property', 'Confirm the seller and the title documents before you pay.'],
] as const;

const CHECKS = [
  ['Seller verification', 'HMIP has checked who is selling. This is not a check on the property.'],
  ['Property review', 'The listing says whether HMIP is still examining the documents or has finished.'],
  ['Registry confirmation', 'Shown only when a check with the land registry has been recorded.'],
  ['Publication approval', 'HMIP has approved the advert. This does not confirm ownership.'],
] as const;

export function Home() {
  usePageTitle();
  const forSale = useAsync(() => listingService.search({ transaction: 'For sale', type: HOMES }), 'featured');
  const featured = forSale?.data.slice(0, 3);
  const catalogue = useAsync(() => dataService.catalogue(), 'catalogue');

  const figures = FIGURES.map(([id, label]) => {
    const indicator = indicatorById(id)!;
    const found = latest(indicator);
    return { id, label, indicator, period: found.period, text: formatValue(found.value, indicator.unit) };
  });
  const urbanShare = indicatorById('urban-share')!;
  const built = ranked(rowsFor(ahcn, resolve(ahcn, { measure: 'completed' }))).slice(0, 5);
  const report = REPORTS[0]!;
  const lagos = photos.lagos;
  const bar = (r: (typeof built)[number]) => ({ label: r.place, value: r.cell.value!, text: formatMeasure(r.cell.value!, ahcn.measures[0]!) });

  return (
    <>
      <section className="h-hero" aria-labelledby="hero-title">
        <picture>
          <source media="(max-width: 767px)" srcSet={lagos.srcSmall} />
          <img className="h-hero__image" src={lagos.src} alt={lagos.alt} width={1920} height={1080} fetchPriority="high" />
        </picture>
        <div className="h-hero__scrim" aria-hidden="true" />
        <div className="nds-container h-hero__content">
          <h1 id="hero-title">Your guide to housing in Nigeria.</h1>
          <p className="h-hero__lead">Find properties, explore housing market data and understand your home financing options.</p>
          <a className="h-btn h-btn--ghost" href="/market">Explore housing data</a>
        </div>
        <p className="h-hero__credit">
          {lagos.place}. Photo: <a href={lagos.page} target="_blank" rel="noreferrer">{lagos.author}, {lagos.licence}</a>
        </p>
      </section>

      <div className="nds-container h-searchwrap">
        <div className="h-searchpanel">
          <h2 className="nds-sr-only">Find a property</h2>
          <PropertySearch />
        </div>
      </div>

      <section className="nds-container h-services" aria-label="HMIP services">
        <Reveal as="ul" stagger>
          {SERVICES.map(([href, title, text]) => (
            <li key={href}>
              <h2><a href={href}>{title}</a></h2>
              <p>{text}</p>
            </li>
          ))}
        </Reveal>
      </section>

      <section className="h-glance" aria-labelledby="market-title">
        <div className="nds-container">
          <Reveal className="h-glance__head">
            <div>
              <h2 id="market-title">Nigeria’s housing market at a glance</h2>
              <p>Housing need, home ownership, population and services. Each figure shows its year and source.</p>
            </div>
            <a className="h-btn h-btn--ghost" href="/market">Explore the housing market</a>
          </Reveal>
          <Reveal as="dl" stagger className="h-glance__figures">
            {figures.map((f) => (
              <div key={f.id}>
                <dt>{f.label}</dt>
                <dd className="h-glance__value"><CountUp text={f.text.split(' ')[0]!} />{f.text.includes(' ') && <span className="h-glance__unit"> {f.text.split(' ').slice(1).join(' ')}</span>}</dd>
                <dd className="h-glance__source">{f.period}, <a href={f.indicator.source.url} target="_blank" rel="noreferrer">{f.indicator.source.organisation}</a></dd>
              </div>
            ))}
          </Reveal>
          <Reveal className="h-glance__panel">
            <div>
              <h3>Homes completed in 2024</h3>
              <p className="h-muted">Reported by state housing corporations. The five largest totals.</p>
              <Bars label="Homes completed in 2024" bars={built.map(bar)} />
              <RouterLink className="h-textlink" to="/market/data-bank/housing-construction-by-state-2024">Explore housing construction by state</RouterLink>
            </div>
            <div>
              <h3>Share of people living in urban areas</h3>
              <p className="h-muted">Nigeria, 2000 to 2025.</p>
              <LineChart rows={urbanShare.observations} unit="percent" label="Share of people living in urban areas" height={220} />
              <RouterLink className="h-textlink" to="/market/data?indicator=urban-share">Explore population figures</RouterLink>
            </div>
          </Reveal>
        </div>
      </section>

      {featured && featured.length > 0 && (
        <section className="h-surface h-surface--warm h-after-panel" aria-labelledby="latest-title">
          <div className="nds-container">
            <div className="h-section__head">
              <h2 id="latest-title">Homes for sale</h2>
              <a className="h-textlink" href="/homes">All properties</a>
            </div>
            <PropertyGrid listings={featured} featured />
          </div>
        </section>
      )}

      <section className="h-surface h-surface--sage" aria-labelledby="afford-title">
        <div className="nds-container">
          <div className="h-finance__head">
            <div>
              <h2 id="afford-title">What can you afford?</h2>
              <p className="h-lead">Enter your income and savings to see what you could borrow and the homes that reaches.</p>
            </div>
            <ul className="h-programmes" aria-label="Home loans compared">
              {loanProgrammes.map((p) => (
                <li key={p.id}>
                  <strong>{p.shortName}</strong>
                  <span>{+(p.annualRate * 100).toFixed(2)}% a year</span>
                  <span>Up to {formatNairaShort(p.maxLoan)}, over up to {p.maxYears} years</span>
                </li>
              ))}
            </ul>
          </div>
          <Reveal className="h-panel">
            <AffordabilityFinder idPrefix="home" />
          </Reveal>
          <p className="h-after-panel-link"><a className="h-textlink" href="/finance#loans">Compare home loans</a></p>
        </div>
      </section>

      <section className="h-research" aria-labelledby="research-title">
        <div className="nds-container">
          <div className="h-section__head">
            <h2 id="research-title">Research and housing insights</h2>
            <a className="h-textlink" href="/resources">All guides and research</a>
          </div>
          <Reveal className="h-research__grid">
            <article className="h-report-card">
              <p className="h-report-card__kind">HMIP research</p>
              <h3><RouterLink to={`/resources/reports/${report.id}`}>{report.title}</RouterLink></h3>
              <p>{report.summary}</p>
              <Bars label="Homes completed in 2024, largest totals" bars={built.slice(0, 3).map(bar)} />
              <RouterLink className="h-btn h-btn--solid" to={`/resources/reports/${report.id}`}>Read the report</RouterLink>
            </article>
            <div className="h-research__side">
              <RouterLink className="h-databank" to="/market/data-bank">
                <span>
                  <strong>{catalogue ? `${catalogue.data.length} datasets in the data bank` : 'Data bank'}</strong>
                  <span>Search, compare and download housing data.</span>
                </span>
              </RouterLink>
              <ul className="h-pubs">
                {publications.map((p) => (
                  <li key={p.url}>
                    <a href={p.url} target="_blank" rel="noreferrer">{p.title}</a>
                    <p>{p.publisher}, {p.date}. {p.summary}</p>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="h-surface h-surface--sage" aria-labelledby="journey-title">
        <div className="nds-container h-journey">
          <Reveal image><Photo name="abujaHomes" className="h-journey__photo" /></Reveal>
          <Reveal>
            <h2 id="journey-title">Buying a home, step by step</h2>
            <ol className="h-journey__steps">
              {STEPS.map(([href, title, text]) => (
                <li key={href}>
                  <a href={href}>{title}</a>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <h3>The four checks on a listing</h3>
            <p>HMIP does not guarantee who owns any property.</p>
            <dl className="h-checks-grid">
              {CHECKS.map(([term, text]) => (
                <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
              ))}
            </dl>
            <a className="h-textlink" href="/resources/what-property-checks-mean">What the checks mean</a>
          </Reveal>
        </div>
      </section>

      <section className="h-sell" aria-labelledby="sell-title">
        <Reveal className="nds-container h-sell__inner">
          <div>
            <h2 id="sell-title">Selling or renting out a property?</h2>
            <p>Property owners, estate agents and developers can list once HMIP has verified their account.</p>
          </div>
          <a className="h-btn h-btn--light" href="/sell">List a property</a>
        </Reveal>
      </section>
    </>
  );
}
