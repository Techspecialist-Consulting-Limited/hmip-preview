import { Banner, Button, Footer, Header } from '@nigerian-design-system/react';
import { useEffect, type MouseEvent } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useAccount, useMediaQuery } from '../ui/hooks';
import { identity } from './identity';
import { primaryNav } from './routes';

export function Layout() {
  const { pathname, hash } = useLocation();
  const navigate = useNavigate();
  const compact = useMediaQuery('(max-width: 1023px)');
  const account = useAccount();
  const accountLink = account ? { label: 'My account', href: '/account' } : { label: 'Sign in', href: '/sign-in' };
  const isCurrent = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));
  // On small screens the account and listing links join the menu.
  const items = compact ? [...primaryNav, accountLink, { label: 'List a property', href: '/sell' }] : primaryNav;

  useEffect(() => {
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (target) target.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash]);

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
            <img className="h-lockup__logo" src={identity.logo} width={Math.round(56 * identity.logoRatio)} height={56} alt="" />
            <span className="h-lockup__name">{identity.platformName}</span>
          </a>
        }
        search={
          compact ? undefined : (
            <div className="h-actions">
              <a className="nds-link" href={accountLink.href}>{accountLink.label}</a>
              <Button href="/sell" variant="outline">List a property</Button>
            </div>
          )
        }
        navigationItems={items.map((item) => ({ ...item, current: isCurrent(item.href) }))}
      />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer
        data={{
          organisation: { href: '/', logoSrc: identity.coatOfArms || identity.operatorLogo, name: identity.operator },
          groups: [
            { heading: 'Property', links: [primaryNav[1]!, { label: 'List a property', href: '/sell' }, accountLink] },
            { heading: 'Information', links: [primaryNav[2]!, primaryNav[3]!, primaryNav[4]!, primaryNav[5]!] },
            { heading: 'HMIP', links: [primaryNav[6]!, { label: 'Data sources', href: '/about#sources' }] },
          ],
          legal: [],
          copyright: `© ${new Date().getFullYear()} ${identity.operator}`,
        }}
      />
    </div>
  );
}
