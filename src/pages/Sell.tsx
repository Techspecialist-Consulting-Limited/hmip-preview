import { Button, Link } from '@nigerian-design-system/react';
import { useAccount, usePageTitle } from '../ui/hooks';

export function Sell() {
  usePageTitle('List a property');
  const account = useAccount();
  return (
    <div className="h-page nds-container h-prose">
      <h1>List a property</h1>
      <p className="h-lead">For individual property owners, estate agents and property developers.</p>
      <h2>How it works</h2>
      <ol>
        <li>Register as a seller. Agents and developers also give their business registration details.</li>
        <li>HMIP verifies your account.</li>
        <li>Submit each property with its details, photographs and title documents.</li>
        <li>HMIP reviews the submission, and publishes it if approved.</li>
      </ol>
      <p>Title documents are never shown to the public.</p>
      {account?.role === 'seller' ? (
        <Button href="/account">Check your verification status</Button>
      ) : account ? (
        <p>You are signed in as a buyer. Sign out and register with another email to sell.</p>
      ) : (
        <>
          <p><Button href="/register?role=seller">Register as a seller</Button></p>
          <Link href="/sign-in" standalone>Sign in to a seller account</Link>
        </>
      )}
    </div>
  );
}
