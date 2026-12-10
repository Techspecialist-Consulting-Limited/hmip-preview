import { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useOutletContext } from 'react-router';
import type { Account, Role, VerificationStatus } from '../../domain/account';
import { accountService } from '../../services/accountService';
import { enquiryService } from '../../services/enquiryService';
import { useAccount } from '../../ui/hooks';
import { Icon, type IconName } from '../../ui/icons';
import { Initials } from '../../ui/Initials';

export const VERIFICATION_LABEL: Record<VerificationStatus, string> = {
  'not-submitted': 'Not yet verified',
  submitted: 'Verification in progress',
  'info-requested': 'More information needed',
  verified: 'Verified',
  rejected: 'Not verified',
};

export const useWorkspace = () => useOutletContext<Account>();

/** Frame for every signed-in page. Signed-out visitors return here after signing in. */
export function Workspace() {
  const account = useAccount();
  const { pathname, search } = useLocation();
  const [leaving, setLeaving] = useState(false);

  // Signing out goes home; arriving signed out goes to sign in.
  if (!account) return <Navigate to={leaving ? '/' : `/sign-in?next=${encodeURIComponent(pathname + search)}`} replace />;

  const seller = account.role === 'seller';
  // Only sellers get a count: it is work waiting for them.
  const waiting = seller ? enquiryService.mine().filter((e) => e.messages.at(-1)?.from === 'buyer').length : 0;
  const verified = account.verification === 'verified';
  const links: [string, string, IconName][] = seller
    ? [
        ['/account', 'Overview', 'grid'],
        ['/account/properties', 'My properties', 'home'],
        ['/account/enquiries', 'Enquiries', 'message'],
        ['/account/verification', 'Profile and verification', 'shield'],
        ['/account/settings', 'Account settings', 'user'],
      ]
    : [
        ['/account/enquiries', 'My enquiries', 'message'],
        ['/account/settings', 'Profile and settings', 'user'],
      ];

  return (
    <>
    <section className="h-workhead" aria-label="Your account">
      <div className="nds-container h-workhead__bar">
        <Initials name={account.name} />
        <div className="h-workhead__who">
          <p className="h-workhead__name">{account.name}</p>
          <p className="h-workhead__status">
            {seller ? account.category : 'Buyer account'}
            {seller && (
              <span className="h-workhead__check" data-verified={verified}>
                {verified && <Icon name="shield" size={16} />}
                {VERIFICATION_LABEL[account.verification]}
              </span>
            )}
          </p>
        </div>
        <button type="button" className="h-signout" onClick={() => { setLeaving(true); accountService.signOut(); }}>
          <Icon name="signout" size={18} />
          Sign out
        </button>
      </div>
    </section>
    <div className="h-body nds-container h-work">
      <div className="h-work__side">
        <nav aria-label="Account">
          <ul>
            {links.map(([to, label, icon]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/account'}>
                  <Icon name={icon} size={20} />
                  {label}
                  {to === '/account/enquiries' && waiting > 0 && <span className="h-work__count">{waiting}<span className="nds-sr-only"> awaiting your reply</span></span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="h-work__main">
        <Outlet context={account} />
      </div>
    </div>
    </>
  );
}

export function RoleOnly({ role }: { role: Role }) {
  const account = useWorkspace();
  if (account.role !== role) return <Navigate to="/account" replace />;
  return <Outlet context={account} />;
}
