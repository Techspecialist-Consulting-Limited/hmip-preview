import { useState } from 'react';
import { Navigate, NavLink, Outlet, useLocation, useOutletContext } from 'react-router';
import type { Account, Role, VerificationStatus } from '../../domain/account';
import { accountService } from '../../services/accountService';
import { enquiryService } from '../../services/enquiryService';
import { useAccount } from '../../ui/hooks';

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
  const links: [string, string][] = seller
    ? [
        ['/account', 'Overview'],
        ['/account/properties', 'My properties'],
        ['/account/enquiries', 'Enquiries'],
        ['/account/verification', 'Profile and verification'],
        ['/account/settings', 'Account settings'],
      ]
    : [
        ['/account/enquiries', 'My enquiries'],
        ['/account/settings', 'Profile and settings'],
      ];

  return (
    <div className="h-page nds-container h-work">
      <div className="h-work__side">
        <p className="h-work__who">
          <strong>{account.name}</strong>
          <span>{seller ? `${account.category}. ${VERIFICATION_LABEL[account.verification]}` : 'Buyer account'}</span>
        </p>
        <nav aria-label="Account">
          <ul>
            {links.map(([to, label]) => (
              <li key={to}>
                <NavLink to={to} end={to === '/account'}>
                  {label}
                  {to === '/account/enquiries' && waiting > 0 && <span className="h-work__count">{waiting}<span className="nds-sr-only"> awaiting your reply</span></span>}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <button type="button" className="h-linkbutton" onClick={() => { setLeaving(true); accountService.signOut(); }}>Sign out</button>
      </div>
      <div className="h-work__main">
        <Outlet context={account} />
      </div>
    </div>
  );
}

export function RoleOnly({ role }: { role: Role }) {
  const account = useWorkspace();
  if (account.role !== role) return <Navigate to="/account" replace />;
  return <Outlet context={account} />;
}
