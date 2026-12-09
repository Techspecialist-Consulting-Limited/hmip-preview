import { NavLink, Outlet } from 'react-router';

const AREAS = [
  ['/market', 'Overview'],
  ['/market/data', 'Explore housing data'],
  ['/market/prices', 'Compare property prices'],
  ['/market/data-bank', 'Data Bank'],
] as const;

export function MarketLayout() {
  return (
    <div className="h-page nds-container">
      <nav className="h-subnav" aria-label="Housing market">
        <ul>
          {AREAS.map(([to, label]) => (
            <li key={to}><NavLink to={to} end={to === '/market'}>{label}</NavLink></li>
          ))}
        </ul>
      </nav>
      <Outlet />
    </div>
  );
}
