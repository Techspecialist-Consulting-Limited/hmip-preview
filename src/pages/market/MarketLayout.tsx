import { NavLink, Outlet } from 'react-router';

const AREAS = [
  ['/market', 'Overview'],
  ['/market/data', 'Explore data'],
  ['/market/prices', 'Property prices'],
  ['/market/data-bank', 'Data bank'],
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
