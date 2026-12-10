import { loanProgrammes } from '../data/loanProgrammes';
import { photos } from '../data/photos';
import { datasets } from '../data/market/datasets';
import { usePageTitle } from '../ui/hooks';
import { PageHero } from '../ui/PageHero';
import { Icon, type IconName } from '../ui/icons';

const SECTIONS = [
  ['why', 'Why HMIP exists'],
  ['do', 'What you can do'],
  ['who', 'Who runs HMIP'],
  ['information', 'Where the information comes from'],
  ['checks', 'What the checks on a listing mean'],
  ['sources', 'Data sources'],
  ['credits', 'Photograph credits'],
] as const;

const SERVICES: { href: string; icon: IconName; label: string; note: string }[] = [
  { href: '/homes', icon: 'search', label: 'Find a property', note: 'For sale or rent, without an account.' },
  { href: '/market', icon: 'chart', label: 'Explore housing data', note: 'Figures on housing need, ownership and services.' },
  { href: '/market/prices', icon: 'home', label: 'Compare property prices', note: 'Asking prices of properties listed on HMIP.' },
  { href: '/finance', icon: 'calculator', label: 'Plan a home purchase', note: 'Estimate your budget and compare home loans.' },
  { href: '/directory', icon: 'building', label: 'Find an organisation', note: 'Lenders, regulators, developers and agencies.' },
  { href: '/resources#guides', icon: 'book', label: 'Read the guides', note: 'Steps and checks for buying a home.' },
  { href: '/sell', icon: 'key', label: 'List a property', note: 'For owners, estate agents and developers.' },
];

export function About() {
  usePageTitle('About HMIP');
  const publishers = datasets.map((d) => ({ label: d.source.organisation, url: d.source.id === 'world-bank' ? 'https://data.worldbank.org/?locations=NG' : d.source.url }));
  const all = [...publishers, ...loanProgrammes.flatMap((p) => p.sources)];
  const sources = [...new Map(all.map((s) => [s.label, s])).values()];
  const credits = Object.values(photos);
  return (
    <>
    <PageHero title="About HMIP" lead="The Housing Market Information Platform (HMIP) brings property listings, housing data, home loan information and guides together in one place." />
    <div className="h-body nds-container h-aboutpage">
      <nav className="h-aboutpage__nav" aria-label="On this page">
        <ul>
          {SECTIONS.map(([id, label]) => <li key={id}><a href={`#${id}`}>{label}</a></li>)}
        </ul>
      </nav>
      <div className="h-prose">
      <h2 id="why">Why HMIP exists</h2>
      <p>
        Finding a home, understanding the housing market and getting a home loan involve information that is spread across
        many places. HMIP puts it where an ordinary person can find it, with the source shown.
      </p>
      <h2 id="do">What you can do</h2>
      <ul className="h-aboutlinks">
        {SERVICES.map((x) => (
          <li key={x.href}>
            <a href={x.href}>
              <Icon name={x.icon} size={22} />
              <span><strong>{x.label}</strong>{x.note}</span>
            </a>
          </li>
        ))}
      </ul>
      <h2 id="who">Who runs HMIP</h2>
      <p>
        HMIP is a platform of the Nigeria Mortgage Refinance Company (NMRC). NMRC buys home loans from lenders so that they
        can lend again. Contact details are on{' '}
        <a className="nds-link" href="https://nmrc.com.ng/" target="_blank" rel="noreferrer">nmrc.com.ng</a>.
      </p>
      <h2 id="information">Where the information comes from</h2>
      <p>
        Housing figures are copied from the publications of the organisations listed under data sources, with their year
        and definition. Advertised prices come from properties listed on HMIP and are not official statistics. Loan terms
        come from the lenders’ own pages.
      </p>
      <h2 id="checks">What the checks on a listing mean</h2>
      <p>
        HMIP checks the seller’s identity and reviews the documents submitted for each property. These checks do not guarantee who owns a property.
        HMIP shows a land registry check only when one has been recorded. Read{' '}
        <a className="nds-link" href="/resources/what-property-checks-mean">what HMIP’s checks mean</a> and{' '}
        <a className="nds-link" href="/resources/check-before-you-pay">how to check a property before you pay</a>.
      </p>
      <h2 id="sources">Data sources</h2>
      <ul>
        {sources.map((s) => (
          <li key={s.label}><a className="nds-link" href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>
        ))}
      </ul>
      <h2 id="credits">Photograph credits</h2>
      <ul>
        {credits.map((p) => (
          <li key={p.place}>
            {p.place}: <a className="nds-link" href={p.page} target="_blank" rel="noreferrer">{p.author}, {p.licence}</a>
          </li>
        ))}
      </ul>
      </div>
    </div>
    </>
  );
}
