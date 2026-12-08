import { Button, Link, Textarea } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { accountService } from '../services/accountService';
import { useAccount } from './hooks';

/** Buyers enquire from the listing (FRS 4.4). Signing in returns them here. */
export function EnquiryForm({ listingId }: { listingId: string }) {
  const account = useAccount();
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  if (!account) {
    return <Button href={`/sign-in?next=/homes/${listingId}`} variant="outline" fullWidth>Sign in to enquire</Button>;
  }
  if (account.role !== 'buyer') return <p>Enquiries are sent from a buyer account.</p>;
  if (sent) {
    return (
      <div role="status">
        <p><strong>Enquiry sent.</strong></p>
        <Link href="/account" standalone>View my enquiries</Link>
      </div>
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (message.trim().length < 10) return setError('Write at least 10 characters.');
    accountService.sendEnquiry(listingId, message);
    setSent(true);
  }

  return (
    <form onSubmit={submit} noValidate>
      <Textarea id="enquiry" name="enquiry" label="Your message to the seller" rows={4} value={message} errorMessage={error} onChange={(e) => setMessage(e.target.value)} />
      <Button type="submit" variant="outline">Send enquiry</Button>
    </form>
  );
}
