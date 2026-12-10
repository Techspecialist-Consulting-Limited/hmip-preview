import { Banner } from '@nigerian-design-system/react';
import { useEffect, type MouseEvent } from 'react';
import { Outlet, useLocation, useNavigate, useNavigationType } from 'react-router';
import { photos } from '../data/photos';
import { useAccount } from '../ui/hooks';
import { identity } from './identity';
import { SiteHeader } from './SiteHeader';

export function Layout() {
  const { pathname, hash, key } = useLocation();
  const navigationType = useNavigationType();
  const navigate = useNavigate();
  const account = useAccount();
  const accountLink = account ? { label: 'My account', href: '/account', name: account.name } : { label: 'Sign in', href: '/sign-in' };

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
      <SiteHeader account={accountLink} />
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
              <p>A platform of the {identity.operator} (NMRC).</p>
            </div>
            {/* Only what the header does not offer. */}
            <nav aria-label="Footer">
              <ul>
                <li><a href="/about#sources">Data sources</a></li>
                <li><a href="/about#credits">Photograph credits</a></li>
                <li><a href="https://nmrc.com.ng/" target="_blank" rel="noreferrer">Contact NMRC</a></li>
              </ul>
            </nav>
          </div>
          <div className="h-footer__bottom">
            <p>© {new Date().getFullYear()} {identity.operator}</p>
            {pathname === '/' && (
              <p>
                Homepage photograph: <a href={photos.lagos.page} target="_blank" rel="noreferrer">{photos.lagos.author}, {photos.lagos.licence}</a>
              </p>
            )}
          </div>
        </div>
      </footer>
    </div>
  );
}
