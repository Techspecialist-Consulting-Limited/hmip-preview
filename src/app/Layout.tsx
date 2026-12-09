import { Banner, Button, Header } from '@nigerian-design-system/react';
import { useEffect, type MouseEvent } from 'react';
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router';
import { useAccount, useMediaQuery } from '../ui/hooks';
import { identity } from './identity';
import { primaryNav } from './routes';

export function Layout() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const compact = useMediaQuery('(max-width: 1023px)');
  const account = useAccount();
  const accountLink = account ? { label: 'My account', href: '/account' } : { label: 'Sign in', href: '/sign-in' };
  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  // On small screens the account and listing links join the menu.
  const items = compact ? [...primaryNav, accountLink, { label: 'List a property', href: '/sell' }] : primaryNav;

  // Scroll position. A new page opens at its top, a link with a hash glides to its target, and Back or Forward
  // returns to where the person was. Scrolling itself is never intercepted.
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    let frame = 0;
    // Saved as the person scrolls: by the time this page unmounts, the next one has already replaced its height.
    const save = () => {
      cancelAnimationFrame(frame);
      // The history entry at the time of the scroll, so a page change that shortens the document cannot overwrite it.
      const entry = (history.state as { key?: string } | null)?.key ?? key;
      frame = requestAnimationFrame(() => sessionStorage.setItem(`h-scroll:${entry}`, String(Math.round(window.scrollY))));
    };
    window.addEventListener('scroll', save, { passive: true });
    return () => {
      window.removeEventListener('scroll', save);
      cancelAnimationFrame(frame);
    };
  }, [key]);

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) {
      target.scrollIntoView();
      return;
    }
    const saved = navigationType === 'POP' ? Number(sessionStorage.getItem(`h-scroll:${key}`)) : 0;
    if (!saved) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return;
    }
    // The page may still be loading its data, so wait briefly for it to be tall enough.
    const until = performance.now() + 1000;
    let frame = 0;
    const restore = () => {
      window.scrollTo({ top: saved, behavior: 'instant' });
      if (Math.abs(window.scrollY - saved) > 2 && performance.now() < until) frame = requestAnimationFrame(restore);
    };
    restore();
    return () => cancelAnimationFrame(frame);
  }, [key]);

  // Design system components render plain anchors; route internal ones without a reload.
  function routeInternalLinks(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest('a');
    if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin) return;
    if (link.getAttribute('href')?.startsWith('#')) return;
    event.preventDefault();
    navigate(link.pathname + link.search + link.hash);
  }

  return (
    <div className="h-shell" onClick={routeInternalLinks}>
      <a className="h-skip" href="#main">Skip to main content</a>
      {identity.showOfficialBanner && <Banner type="official" />}
      <Header
        // Remount on navigation so an open mobile menu closes.
        key={`${compact}-${pathname}`}
        device={compact ? 'mobile' : 'desktop'}
        mobileMenu="drill-down"
        lockup={
          <a className="h-lockup" href="/" aria-label={`${identity.platformName}, by ${identity.operator}. Home`}>
            {identity.coatOfArms && <img className="h-lockup__arms" src={identity.coatOfArms} width={44} height={37} alt="" />}
            <img className="h-lockup__logo" src={identity.logo} width={Math.round(64 * identity.logoRatio)} height={64} alt="" />
            <span className="h-lockup__name">{identity.platformName}</span>
          </a>
        }
        search={
          compact ? undefined : (
            <div className="h-actions">
              <a className="nds-link" href={accountLink.href}>{accountLink.label}</a>
              <Button href="/sell">List a property</Button>
            </div>
          )
        }
        navigationItems={items.map((item) => ({ ...item, current: isCurrent(item.href) }))}
      />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <footer className="h-footer">
        <div className="nds-container">
          <div className="h-footer__top">
            <div className="h-footer__brand">
              <div className="h-footer__logos">
                <img src={identity.logo} width={Math.round(48 * identity.logoRatio)} height={48} alt={identity.logoAlt} />
                <img src={identity.operatorLogo} width={Math.round(36 * identity.operatorLogoRatio)} height={36} alt={identity.operator} />
              </div>
              <strong>{identity.platformName}</strong>
              <p>A platform of the {identity.operator} (NMRC).</p>
            </div>
            <div className="h-footer__cols">
              <nav aria-labelledby="f-property">
                <h2 id="f-property">Property</h2>
                <ul>
                  <li><a href="/homes">Find a property</a></li>
                  <li><a href="/sell">List a property</a></li>
                  <li><a href={accountLink.href}>{accountLink.label}</a></li>
                </ul>
              </nav>
              <nav aria-labelledby="f-market">
                <h2 id="f-market">Housing market</h2>
                <ul>
                  <li><a href="/market">Overview</a></li>
                  <li><a href="/market/data">Explore data</a></li>
                  <li><a href="/market/prices">Property prices</a></li>
                  <li><a href="/market/data-bank">Data bank</a></li>
                </ul>
              </nav>
              <nav aria-labelledby="f-help">
                <h2 id="f-help">Finance and guidance</h2>
                <ul>
                  <li><a href="/finance">Housing finance</a></li>
                  <li><a href="/directory">Directory</a></li>
                  <li><a href="/resources">Resources</a></li>
                </ul>
              </nav>
              <nav aria-labelledby="f-hmip">
                <h2 id="f-hmip">About</h2>
                <ul>
                  <li><a href="/about">About HMIP</a></li>
                  <li><a href="/about#sources">Data sources</a></li>
                  <li><a href="/about#credits">Photograph credits</a></li>
                  <li><a href="https://nmrc.com.ng/" target="_blank" rel="noreferrer">Contact NMRC</a></li>
                </ul>
              </nav>
            </div>
          </div>
          <div className="h-footer__bottom">
            <p>© {new Date().getFullYear()} {identity.operator}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
