import { TextInput } from '@nigerian-design-system/react';
import { NavLink, Outlet, useLocation, useSearchParams } from 'react-router';
import { PageHero } from '../../ui/PageHero';
import { StatStrip } from '../../ui/StatStrip';
import { overviewStats } from './Overview';

const AREAS = [
  ['/market', 'Overview'],
  ['/market/data', 'Explore housing data'],
  ['/market/prices', 'Compare property prices'],
  ['/market/data-bank', 'Data Bank'],
] as const;

const HEROES: Record<string, { title: string; lead: string; image?: 'lagos' }> = {
  '/market': {
    title: 'Understanding Nigeria’s housing market',
    lead: 'Explore housing needs, property prices, construction activity and homeownership across Nigeria.',
  },
  '/market/data': { title: 'Explore housing data', lead: 'Choose a figure, compare areas and years, and download the data.' },
  '/market/prices': {
    title: 'Compare property prices',
    lead: 'Asking prices of properties listed on HMIP. They are not prices actually paid, and do not cover the whole market.',
    image: 'lagos',
  },
  '/market/data-bank': { title: 'Explore Nigeria’s housing data', lead: 'Search, compare and download data on housing, property prices, construction and home finance.' },
};

/** The search that heads the Data Bank. It writes to the address, which the list reads. */
function DatasetSearch() {
  const [params, setParams] = useSearchParams();
  return (
    <form role="search" aria-label="Find a dataset" onSubmit={(e) => e.preventDefault()}>
      <TextInput
        id="q"
        name="q"
        type="search"
        label="Search datasets"
        value={params.get('q') ?? ''}
        onChange={(e) => {
          const next = new URLSearchParams(params);
          if (e.target.value) next.set('q', e.target.value);
          else next.delete('q');
          setParams(next, { replace: true });
        }}
      />
    </form>
  );
}

export function MarketLayout() {
  const path = useLocation().pathname.replace(/\/$/, '') || '/market';
  const hero = HEROES[path];
  // Dataset pages bring their own introduction.
  if (!hero) return <Outlet />;
  if (path === '/market/data-bank') {
    return (
      <>
        <PageHero compact overlap title={hero.title} lead={hero.lead} />
        <div className="nds-container h-searchwrap"><div className="h-searchpanel"><DatasetSearch /></div></div>
        <div className="h-body nds-container"><Outlet /></div>
      </>
    );
  }
  return (
    <>
      <PageHero compact={path !== "/market"} title={hero.title} lead={hero.lead} image={hero.image} position="50% 60%" aside={path === '/market' ? <StatStrip stats={overviewStats()} /> : undefined} />
      <div className="h-body nds-container">
        <nav className="h-subnav" aria-label="Housing market">
          <ul>
            {AREAS.map(([to, label]) => (
              <li key={to}><NavLink to={to} end={to === '/market'}>{label}</NavLink></li>
            ))}
          </ul>
        </nav>
        <Outlet />
      </div>
    </>
  );
}
