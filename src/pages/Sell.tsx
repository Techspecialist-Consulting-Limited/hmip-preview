import { Button, Link } from '@nigerian-design-system/react';
import { Navigate } from 'react-router';
import { useAccount, usePageTitle } from '../ui/hooks';

export function Sell() {
  usePageTitle('List a property');
  const account = useAccount();
  // A signed-in seller goes straight to their own work.
  if (account?.role === 'seller') return <Navigate to="/account" replace />;
  return (
    <div className="h-page nds-container h-prose">
      <h1>List a property</h1>
      <p className="h-lead">Individual property owners, estate agents and property developers can list properties on HMIP.</p>
      {account ? (
        <p>You are signed in as a buyer. Sign out, then create a seller account with another email address.</p>
      ) : (
        <div className="h-actions-row">
          <Button href="/register?role=seller">Create a seller account</Button>
          <Link href="/sign-in?next=/account" standalone>Sign in</Link>
        </div>
      )}
      <h2>How listing works</h2>
      <ol>
        <li>Create a seller account and say whether you are an owner, an agent or a developer.</li>
        <li>Send your details and a document that supports them. HMIP checks them and verifies your account.</li>
        <li>Add each property with its details, photographs and title documents, such as a Certificate of Occupancy.</li>
        <li>HMIP reviews the property. If it is approved, it is published.</li>
      </ol>
      <h2>What HMIP publishes</h2>
      <p>
        Only approved properties are public. A listing shows its price, details and photographs, and the checks HMIP has
        completed. HMIP never shows your title documents to the public.
      </p>
      <p>You can save a property and finish it later. HMIP may ask you for more information during a review.</p>
    </div>
  );
}
