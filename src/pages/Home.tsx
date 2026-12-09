import { Link as RouterLink } from 'react-router';
import { photos } from '../data/photos';
import { ahcn } from '../data/market/ahcn';
import { indicatorById } from '../data/market/indicators';
import { REPORTS } from '../data/reports';
import { formatValue, latest } from '../domain/indicators';
import { HOMES } from '../domain/listing';
import { formatMeasure, ranked, resolve, rowsFor } from '../domain/tables';
import { listingService } from '../services/listingService';
import { AffordabilityFinder } from '../ui/AffordabilityFinder';
import { Bars, LineChart } from '../ui/charts';
import { useAsync, usePageTitle } from '../ui/hooks';
import { CountUp, Reveal } from '../ui/motion';
import { Icon } from '../ui/icons';
import { Photo } from '../ui/Photo';
import { PropertyGrid } from '../ui/PropertyCard';
import { PropertySearch } from '../ui/PropertySearch';

const SERVICES = [
  ['/homes', 'home', 'Find a property', 'Search for homes, land and commercial properties.'],
  ['/market', 'chart', 'Explore housing data', 'View, compare and download housing statistics.'],
  ['/finance', 'calculator', 'Plan your home purchase', 'Calculate your budget and compare home loans.'],
  ['/resources', 'book', 'Housing guides and research', 'Read practical guides and housing market reports.'],
] as const;

const FIGURES = [
  ['deficit', 'Estimated number of additional homes needed'],
  ['own', 'Households that own their homes'],
  ['urban-share', 'People living in towns and cities'],
  ['electricity', 'People with access to electricity'],
] as const;

/** Shorter names for the line under a figure. The full source is on the data page. */
const SHORT_SOURCE: Record<string, string> = { 'Federal Ministry of Information and National Orientation': 'Federal Ministry of Information' };

const STEPS = [
  ['/finance#afford', 'wallet', 'Work out your budget', 'Enter your income and savings to see what you can spend.'],
  ['/homes', 'search', 'Find a suitable property', 'Search homes for sale and compare asking prices.'],
  ['/finance#loans', 'bank', 'Explore financing options', 'Compare home loans if you need one. You can also pay in full.'],
  ['/resources/check-before-you-pay', 'shield', 'Check the property before paying', 'Confirm the seller and the title documents first.'],
  ['/resources/buying-a-home', 'key', 'Complete your purchase', 'Know what to expect when you pay, sign and receive your documents.'],
] as const;

const CHECKS = [
  ['Seller identity', 'Shows whether HMIP has checked the seller’s identity.'],
  ['Property document review', 'Shows whether HMIP has reviewed the submitted property documents.'],
  ['Land registry check', 'Shows whether information has been confirmed with the relevant land registry, where available.'],
  ['Listing approval', 'Shows whether HMIP has approved the listing for publication.'],
] as const;

export function Home() {
  usePageTitle();
  const forSale = useAsync(() => listingService.search({ transaction: 'For sale', type: HOMES }), 'featured');
  const featured = forSale?.data.slice(0, 3);

  const figures = FIGURES.map(([id, label]) => {
    const indicator = indicatorById(id)!;
    const found = latest(indicator);
    return { id, label, indicator, period: found.period, text: formatValue(found.value, indicator.unit), source: SHORT_SOURCE[indicator.source.organisation] ?? indicator.source.organisation };
  });
  const urbanShare = indicatorById('urban-share')!;
  const urbanFound = latest(urbanShare);
  const urbanLatest = formatValue(urbanFound.value, urbanShare.unit);
  const urbanPeriod = urbanFound.period;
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
          <p className="h-hero__lead">Find a property, explore housing data and learn how to finance your home.</p>
        </div>
      </section>

      <div className="nds-container h-searchwrap">
        <div className="h-searchpanel">
          <h2 className="nds-sr-only">Find a property</h2>
          <PropertySearch />
        </div>
      </div>

      <section className="nds-container h-services" aria-label="HMIP services">
        <Reveal as="ul" stagger>
          {SERVICES.map(([href, icon, title, text]) => (
            <li key={href}>
              <span className="h-services__icon"><Icon name={icon} /></span>
              <div>
                <h2><a href={href}>{title}</a></h2>
                <p>{text}</p>
              </div>
              <span className="h-services__arrow"><Icon name="arrow" size={20} /></span>
            </li>
          ))}
        </Reveal>
      </section>

      <section className="h-glance" aria-labelledby="market-title">
        <div className="nds-container">
          <Reveal className="h-glance__head">
            <div>
              <h2 id="market-title">Housing in Nigeria</h2>
              <p>Explore data on housing needs, homeownership and living conditions.</p>
            </div>
            <a className="h-btn h-btn--ghost" href="/market">Explore housing data</a>
          </Reveal>
          <Reveal as="ul" stagger className="h-glance__figures">
            {figures.map((f) => {
              const [number = '', ...unit] = f.text.split(' ');
              return (
                <li key={f.id} className="h-stat">
                  <p className="h-stat__figure"><CountUp text={number} />{unit.length > 0 && <span className="h-stat__unit"> {unit.join(' ')}</span>}</p>
                  <p className="h-stat__meaning"><a href={`/market/data?indicator=${f.id}`}>{f.label}</a></p>
                  <p className="h-stat__source">{f.period} · {f.source}</p>
                </li>
              );
            })}
          </Reveal>
          <p className="h-glance__note">Homeownership counts households, not people. Access to electricity does not mean a constant supply.</p>
          <Reveal className="h-glance__panel">
            <div>
              <h3>Homes completed by state housing corporations</h3>
              <p className="h-muted">2024 · Five states with the highest reported figures</p>
              <Bars label="Homes completed by state housing corporations in 2024" bars={built.map(bar)} />
              <RouterLink className="h-textlink" to="/market/data-bank/housing-construction-by-state-2024">Explore housing construction by state</RouterLink>
            </div>
            <div>
              <h3>How many Nigerians live in towns and cities?</h3>
              <p className="h-muted"><strong>{urbanLatest}</strong> in {urbanPeriod} · World Bank</p>
              <LineChart rows={urbanShare.observations} unit="percent" label="Share of people living in towns and cities" height={220} />
              <RouterLink className="h-textlink" to="/market/data?indicator=urban-share">Explore population data</RouterLink>
            </div>
          </Reveal>
        </div>
      </section>

      {featured && featured.length > 0 && (
        <section className="h-surface h-surface--warm h-after-panel" aria-labelledby="latest-title">
          <div className="nds-container">
            <div className="h-section__head">
              <h2 id="latest-title">Homes for sale</h2>
              <a className="h-textlink" href="/homes">View all properties</a>
            </div>
            <PropertyGrid listings={featured} featured />
          </div>
        </section>
      )}

      <section className="h-surface h-surface--sage" aria-labelledby="afford-title">
        <div className="nds-container">
          <div className="h-finance__head">
            <h2 id="afford-title">How much can you afford to spend on a home?</h2>
            <p className="h-lead">Enter your monthly income and savings to estimate your home budget.</p>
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
            <h2 id="research-title">Housing research and reports</h2>
            <a className="h-textlink" href="/resources">All guides and research</a>
          </div>
          <Reveal className="h-research__grid">
            <RouterLink className="h-feature" to={`/resources/reports/${report.id}`}>
              <span className="h-feature__kind">HMIP research</span>
              <strong className="h-feature__title">{report.title}</strong>
              <span className="h-feature__text">{report.summary}</span>
              <span className="h-feature__meta">Data for 2024 · Published {report.published}</span>
              <span className="h-feature__action">Explore the research <Icon name="arrow" size={18} /></span>
            </RouterLink>
            <RouterLink className="h-databank" to="/market/data-bank">
              <span className="h-databank__icon"><Icon name="chart" size={28} /></span>
              <span>
                <strong>Data Bank</strong>
                <span>Search, compare and download housing datasets.</span>
              </span>
              <span className="h-databank__action">Open the Data Bank <Icon name="arrow" size={18} /></span>
            </RouterLink>
          </Reveal>
        </div>
      </section>

      <section className="h-surface h-surface--sage" aria-labelledby="steps-title">
        <div className="nds-container">
          <h2 id="steps-title">Steps to buying a home</h2>
          <Reveal as="ol" stagger className="h-timeline">
            {STEPS.map(([href, icon, title, text]) => (
              <li key={href}>
                <span className="h-timeline__icon"><Icon name={icon} size={22} /></span>
                <h3><a href={href}>{title}</a></h3>
                <p>{text}</p>
              </li>
            ))}
          </Reveal>
        </div>
      </section>

      <section className="h-checks-section" aria-labelledby="checks-title">
        <div className="nds-container h-journey">
          <Reveal image><Photo name="abujaHomes" className="h-journey__photo" /></Reveal>
          <Reveal>
            <h2 id="checks-title">Know what has been checked before you buy</h2>
            <dl className="h-checks-list">
              {CHECKS.map(([term, text]) => (
                <div key={term}><dt>{term}</dt><dd>{text}</dd></div>
              ))}
            </dl>
            <p className="h-safety">Listing approval does not guarantee property ownership. Always carry out independent ownership checks before paying.</p>
            <a className="h-textlink" href="/resources/what-property-checks-mean">What the checks mean</a>
          </Reveal>
        </div>
      </section>

      <section className="h-sell" aria-labelledby="sell-title">
        <Reveal className="nds-container h-sell__inner">
          <span className="h-sell__icon"><Icon name="key" size={28} /></span>
          <div>
            <h2 id="sell-title">Selling or renting out a property?</h2>
            <p>Property owners, estate agents and developers can list properties on HMIP after their accounts are verified.</p>
          </div>
          <a className="h-btn h-btn--light" href="/sell">List a property</a>
        </Reveal>
      </section>
    </>
  );
}
