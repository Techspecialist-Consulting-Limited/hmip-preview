import { Breadcrumb, Button, Textarea } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { useParams } from 'react-router';
import { enquiryStatus } from '../../domain/enquiry';
import { enquiryService } from '../../services/enquiryService';
import { date, dateTime, Problem, useAction } from '../../ui/form';
import { usePageTitle } from '../../ui/hooks';
import { NotFound } from '../NotFound';
import { useWorkspace } from './Workspace';

export function Enquiries() {
  const seller = useWorkspace().role === 'seller';
  usePageTitle(seller ? 'Enquiries' : 'My enquiries');
  const enquiries = enquiryService.mine();

  return (
    <>
      <h1>{seller ? 'Enquiries' : 'My enquiries'}</h1>
      {enquiries.length ? (
        <ul className="h-rows">
          {enquiries.map((e) => {
            const last = e.messages.at(-1)!;
            return (
              <li key={e.id}>
                <div>
                  <h2><a href={`/account/enquiries/${e.id}`}>{e.listingTitle}</a></h2>
                  <p className="h-muted">{seller ? `From ${e.other.name}` : `To ${e.other.name}`}, {date(last.on)}</p>
                  <p className="h-clip">{last.text}</p>
                </div>
                <p className={`h-status ${last.from === (seller ? 'buyer' : 'seller') ? 'h-status--action' : ''}`}>{enquiryStatus(e)}</p>
              </li>
            );
          })}
        </ul>
      ) : seller ? (
        <p>When a buyer asks about one of your published properties, it appears here.</p>
      ) : (
        <>
          <p>Ask a seller about a property and the conversation appears here.</p>
          <p><Button href="/homes">Find a property</Button></p>
        </>
      )}
    </>
  );
}

export function EnquiryThread() {
  const { id = '' } = useParams();
  const { role } = useWorkspace();
  // Only the two people in a conversation can find it.
  const enquiry = enquiryService.get(id);
  usePageTitle(enquiry?.listingTitle);
  const [text, setText] = useState('');
  const { problem, run } = useAction();
  if (!enquiry) return <NotFound />;

  async function reply(event: FormEvent) {
    event.preventDefault();
    if (await run(() => enquiryService.reply(id, text))) setText('');
  }

  return (
    <>
      <Breadcrumb items={[{ label: role === 'seller' ? 'Enquiries' : 'My enquiries', href: '/account/enquiries' }]} current={enquiry.listingReference} />
      <h1>{enquiry.listingTitle}</h1>
      <p>
        {enquiry.listed ? <a className="nds-link" href={`/homes/${enquiry.listingId}`}>View the property</a> : 'This property is no longer listed.'}
      </p>
      {role === 'seller' && (
        <p className="h-muted">{enquiry.other.name}: <a className="nds-link" href={`mailto:${enquiry.other.email}`}>{enquiry.other.email}</a>, {enquiry.other.phone}</p>
      )}
      <ol className="h-thread" aria-label="Messages">
        {enquiry.messages.map((m, i) => (
          <li key={i} className={m.from === role ? 'h-thread__mine' : ''}>
            <p className="h-thread__meta"><strong>{m.from === role ? 'You' : enquiry.other.name}</strong> {dateTime(m.on)}</p>
            <p>{m.text}</p>
          </li>
        ))}
      </ol>
      <form className="h-fields" onSubmit={reply} noValidate>
        <Textarea id="reply" name="reply" label={role === 'seller' ? 'Your reply' : 'Send another message'} rows={4} maxLength={2000} value={text} onChange={(e) => setText(e.target.value)} />
        <Problem message={problem} />
        <div><Button type="submit">Send</Button></div>
      </form>
    </>
  );
}
