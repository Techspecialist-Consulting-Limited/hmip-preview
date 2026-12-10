import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';
import { identity } from './identity';
import { Icon } from '../ui/icons';
import { Initials } from '../ui/Initials';
import { isGroup, primaryNav, type NavItem } from './routes';

interface Props {
  /** `name` is set when someone is signed in. */
  account: { label: string; href: string; name?: string };
}

const matches = (pathname: string, item: NavItem) =>
  isGroup(item) ? item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`)) : pathname === item.href || pathname.startsWith(`${item.href}/`);

const slug = (label: string) => label.toLowerCase().replace(/\s+/g, '-');

function Chevron() {
  return (
    <svg className="h-nav__chevron" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true" focusable="false">
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Sticky header: logo, primary navigation with dropdowns, account actions, and a menu for small screens. */
export function SiteHeader({ account }: Props) {
  const { pathname, search, hash } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState<string | null>(null);
  const [menu, setMenu] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const navRef = useRef<HTMLUListElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const timer = useRef(0);

  // Compact once the page has moved. The header is fixed and its page space is reserved, so nothing shifts.
  useEffect(() => {
    let frame = 0;
    const update = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => setScrolled(window.scrollY > 12));
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      cancelAnimationFrame(frame);
    };
  }, []);

  // Moving to another page closes anything open.
  useEffect(() => {
    setOpen(null);
    setMenu(false);
  }, [pathname, search, hash]);

  useEffect(() => {
    document.documentElement.classList.toggle('h-menu-open', menu);
    return () => document.documentElement.classList.remove('h-menu-open');
  }, [menu]);

  useEffect(() => {
    const away = (e: PointerEvent) => {
      if (!(e.target as Element).closest('.h-header')) {
        setOpen(null);
        setMenu(false);
      }
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      const owner = open ? navRef.current?.querySelector<HTMLElement>(`[data-group="${open}"] > button`) : menu ? document.querySelector<HTMLElement>('.h-menubtn') : null;
      setOpen(null);
      setMenu(false);
      owner?.focus();
    };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', escape);
    };
  }, [open, menu]);

  // The sliding indicator follows the current page.
  useLayoutEffect(() => {
    const place = () => {
      const bar = barRef.current;
      const current = navRef.current?.querySelector<HTMLElement>('[data-current="true"] > :is(a, button)');
      if (!bar) return;
      if (!current) {
        bar.style.opacity = '0';
        return;
      }
      const label = current.querySelector<HTMLElement>('.h-nav__label') ?? current;
      const list = navRef.current!.getBoundingClientRect();
      const box = label.getBoundingClientRect();
      bar.style.opacity = '1';
      bar.style.transform = `translateX(${box.left - list.left}px) scaleX(${box.width / 100})`;
    };
    place();
    window.addEventListener('resize', place);
    document.fonts?.ready.then(place);
    return () => window.removeEventListener('resize', place);
  }, [pathname, scrolled]);

  const hold = (name: string) => {
    window.clearTimeout(timer.current);
    setOpen(name);
  };
  const release = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setOpen(null), 160);
  };
  const hoverable = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function onKey(e: React.KeyboardEvent, name: string) {
    const list = e.currentTarget.closest('li')!.querySelectorAll<HTMLElement>('.h-nav__menu a');
    const active = document.activeElement as HTMLElement;
    const at = Array.from(list).indexOf(active);
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setOpen(name);
      requestAnimationFrame(() => list[Math.min(list.length - 1, at + 1)]?.focus());
    } else if (e.key === 'ArrowUp' && at >= 0) {
      e.preventDefault();
      if (at === 0) (e.currentTarget.closest('li')!.querySelector('button') as HTMLElement).focus();
      else list[at - 1]?.focus();
    } else if (e.key === 'Home' && at >= 0) {
      e.preventDefault();
      list[0]?.focus();
    } else if (e.key === 'End' && at >= 0) {
      e.preventDefault();
      list[list.length - 1]?.focus();
    }
  }

  const here = pathname + hash;

  return (
    <>
      <div className="h-header-space" aria-hidden="true" />
      <header className="h-header" data-scrolled={scrolled} data-menu={menu}>
        <div className="nds-container h-header__bar">
          <a className="h-brand" href="/">
            <img className="h-brand__logo" src={identity.logo} width={Math.round(56 * identity.logoRatio)} height={56} alt="" />
            <span className="h-brand__name">
              <strong>HMIP</strong>
              <span>Housing Market <br />Information Platform</span>
            </span>
            <span className="nds-sr-only">, home</span>
          </a>

          <nav className="h-nav" aria-label="Primary">
            <ul ref={navRef}>
              {primaryNav.map((item) =>
                isGroup(item) ? (
                  <li
                    key={item.label}
                    data-group={item.label}
                    data-current={matches(pathname, item)}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && hoverable() && hold(item.label)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && hoverable() && release()}
                    onKeyDown={(e) => onKey(e, item.label)}
                    onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && open === item.label && setOpen(null)}
                  >
                    <button type="button" aria-expanded={open === item.label} aria-controls={`menu-${slug(item.label)}`} onClick={() => setOpen(open === item.label ? null : item.label)}>
                      <span className="h-nav__label">{item.label}</span>
                      <Chevron />
                    </button>
                    <ul className="h-nav__menu" id={`menu-${slug(item.label)}`} data-open={open === item.label}>
                      {item.items.map((link, i) => (
                        <li key={link.href} style={{ '--i': i } as React.CSSProperties}>
                          <a href={link.href} aria-current={here === link.href ? 'page' : undefined} tabIndex={open === item.label ? 0 : -1}>
                            {link.icon && <span className="h-nav__icon" aria-hidden="true"><Icon name={link.icon} size={20} /></span>}
                            <span className="h-nav__text">
                              <span className="h-nav__title">{link.label}</span>
                              {link.note && <span className="h-nav__note">{link.note}</span>}
                            </span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.label} data-current={matches(pathname, item)}>
                    <a href={item.href} aria-current={pathname === item.href ? 'page' : undefined}><span className="h-nav__label">{item.label}</span></a>
                  </li>
                ),
              )}
            </ul>
            <span className="h-nav__bar" ref={barRef} aria-hidden="true" />
          </nav>

          <div className="h-header__actions">
            <a className="h-header__signin" href={account.href}>
              {account.name ? <Initials name={account.name} /> : <Icon name="user" size={18} />}
              {account.label}
            </a>
            <a className="h-btn h-btn--solid h-btn--small" href="/sell">List a property</a>
          </div>

          <button type="button" className="h-menubtn" aria-expanded={menu} aria-controls="mobile-menu" onClick={() => setMenu(!menu)}>
            <span className="h-menubtn__icon" aria-hidden="true"><i /><i /><i /></span>
            <span>{menu ? 'Close' : 'Menu'}</span>
          </button>
        </div>

        <div className="h-mobile" id="mobile-menu" data-open={menu} inert={!menu}>
          <nav aria-label="Menu">
            <ul>
              {primaryNav.map((item) =>
                isGroup(item) ? (
                  <li key={item.label}>
                    <button type="button" aria-expanded={group === item.label} onClick={() => setGroup(group === item.label ? null : item.label)}>
                      {item.label}
                      <Chevron />
                    </button>
                    <div className="h-mobile__group" data-open={group === item.label}>
                      <ul>
                        {item.items.map((link) => (
                          <li key={link.href}><a href={link.href} aria-current={here === link.href ? 'page' : undefined}>{link.label}</a></li>
                        ))}
                      </ul>
                    </div>
                  </li>
                ) : (
                  <li key={item.label}><a href={item.href} aria-current={pathname === item.href ? 'page' : undefined}>{item.label}</a></li>
                ),
              )}
            </ul>
          </nav>
          <div className="h-mobile__actions">
            <a className="h-btn h-btn--solid" href="/sell">List a property</a>
            <a className="h-btn h-btn--outline" href={account.href}>{account.label}</a>
          </div>
        </div>
      </header>
    </>
  );
}
