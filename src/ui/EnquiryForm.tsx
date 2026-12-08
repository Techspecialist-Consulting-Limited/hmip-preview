import { Button, Link, Textarea } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { enquiryService } from '../services/enquiryService';
import { Problem, useAction } from './form';
import { useAccount } from './hooks';

/** Buyers enquire from the listing (FRS 4.4). Signing in returns them here. */
export function EnquiryForm({ listingId }: { listingId: string }) {
  const account = useAccount();
  const [message, setMessage] = useState('');
  const [sentId, setSentId] = useState('');
  const { problem, busy, run } = useAction();

  if (!account) {
    const next = encodeURIComponent(`/homes/${listingId}#enquire`);
    return (
      <>
        <Button href={`/sign-in?next=${next}`} fullWidth>Sign in to ask the seller</Button>
        <p className="h-note"><a className="nds-link" href={`/register?role=buyer&next=${next}`}>Create a buyer account</a></p>
      </>
    );
  }
  if (account.role !== 'buyer') return <p className="h-note">Only buyer accounts can send messages to sellers.</p>;
  const existing = enquiryService.mine().find((e) => e.listingId === listingId);
  if (sentId || existing) {
    return (
      <div role="status">
        <p><strong>{sentId ? 'Enquiry sent.' : 'You have already sent an enquiry about this property.'}</strong></p>
        <Link href={`/account/enquiries/${sentId || existing!.id}`} standalone>View your messages</Link>
      </div>
    );
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    run(() => setSentId(enquiryService.send(listingId, message)));
  }

  return (
    <form onSubmit={submit} noValidate>
      <Textarea id="enquiry" name="enquiry" label="Your message to the seller" rows={4} maxLength={2000} value={message} onChange={(e) => setMessage(e.target.value)} />
      <p className="h-note">The seller will see your name, email address and phone number.</p>
      <Problem message={problem} />
      <Button type="submit" disabled={busy}>Send enquiry</Button>
    </form>
  );
}
