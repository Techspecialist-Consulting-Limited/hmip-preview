import { Select } from './Select';
import { Button, Textarea, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { REPORT_REASONS } from '../domain/enquiry';
import { reportService } from '../services/enquiryService';
import { Problem, useAction } from './form';

/** Anyone can report a listing, without an account (FRS 10). */
export function ReportListing({ listingId }: { listingId: string }) {
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [contact, setContact] = useState('');
  const [sent, setSent] = useState(false);
  const { problem, run } = useAction();

  function submit(event: FormEvent) {
    event.preventDefault();
    run(() => {
      reportService.send(listingId, reason, details, contact);
      setSent(true);
    });
  }

  return (
    <details className="h-report">
      <summary>Report a problem with this listing</summary>
      {sent ? (
        <p role="status"><strong>Report received.</strong> HMIP will check it.</p>
      ) : (
        <form onSubmit={submit} noValidate>
          <Select id="report-reason" name="reason" label="What is wrong?" value={reason} onChange={(e) => setReason(e.target.value)}>
            <option value="">Choose one</option>
            {REPORT_REASONS.map((r) => <option key={r}>{r}</option>)}
          </Select>
          <Textarea id="report-details" name="details" label="What did you notice?" rows={4} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} />
          <TextInput id="report-contact" name="contact" label="Your email or phone number, if HMIP may contact you" optional value={contact} onChange={(e) => setContact(e.target.value)} />
          <Problem message={problem} />
          <Button type="submit" variant="outline">Send report</Button>
        </form>
      )}
    </details>
  );
}
