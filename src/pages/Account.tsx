import { Button } from '@nigerian-design-system/react';
import { useState } from 'react';
import { Navigate } from 'react-router';
import type { Account as AccountDetails, Enquiry } from '../domain/account';
import type { Listing } from '../domain/listing';
import { accountService } from '../services/accountService';
import { listingService } from '../services/listingService';
import { useAccount, useAsync, usePageTitle } from '../ui/hooks';

const VERIFICATION = {
  pending: 'Awaiting HMIP review. You can submit properties once your account is verified.',
  verified: 'Verified.',
  failed: 'Not verified. Contact HMIP.',
};

export function Account() {
  usePageTitle('My account');
  const account = useAccount();
  const [leaving, setLeaving] = useState(false);
  // Signing out goes home; arriving signed out goes to sign in.
  if (!account) return <Navigate to={leaving ? '/' : '/sign-in'} replace />;
  return (
    <AccountView
      account={account}
      onSignOut={() => {
        setLeaving(true);
        accountService.signOut();
      }}
    />
  );
}

function AccountView({ account, onSignOut }: { account: AccountDetails; onSignOut: () => void }) {
  const sent = useAsync(
    async () =>
      Promise.all(
        accountService.enquiries().map(async (e): Promise<[Enquiry, Listing | undefined]> => [e, await listingService.get(e.listingId)]),
      ),
    account.email,
  );
  const details = [
    ['Name', account.name],
    ['Email', account.email],
    ['Phone', account.phone],
    ['Account', account.category ?? 'Buyer'],
    ['Business', account.businessName],
    ['Registration number', account.registrationNumber],
  ].filter(([, value]) => value);

  return (
    <div className="h-page nds-container h-prose">
      <h1>My account</h1>
      {account.verification && (
        <>
          <h2>Account verification</h2>
          <p className="h-lead">{VERIFICATION[account.verification]}</p>
        </>
      )}
      {account.role === 'buyer' && (
        <>
          <h2>My enquiries</h2>
          {sent && (sent.data.length ? (
            <ul className="h-links">
              {sent.data.map(([enquiry, listing]) => (
                <li key={enquiry.id}>
                  {listing ? <a href={`/homes/${listing.id}`}>{listing.title}, {listing.neighbourhood}</a> : <span>Listing no longer available</span>}
                  <p>{enquiry.message}</p>
                  <p>{enquiry.status} {new Date(enquiry.submittedOn).toLocaleDateString('en-NG', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p>You have not sent any enquiries. <a className="nds-link" href="/homes">Find a property</a></p>
          ))}
        </>
      )}
      <h2>My details</h2>
      <dl className="h-facts">
        {details.map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
      </dl>
      <p>
        <Button variant="tertiary" onClick={onSignOut}>
          Sign out
        </Button>
      </p>
    </div>
  );
}
