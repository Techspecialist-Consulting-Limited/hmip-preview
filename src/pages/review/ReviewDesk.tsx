/**
 * Local review desk: stands in for the HMIP Admin Portal so the seller journey
 * can be completed on this device. Routed only in development (see App.tsx)
 * and not linked from the platform.
 */
import { Button, Textarea } from '@nigerian-design-system/react';
import { useState, type ReactNode } from 'react';
import { publicName } from '../../domain/account';
import { PROPERTY_CHECKS } from '../../domain/listing';
import { listingStatus, publicationBlockers, type PropertyRecord } from '../../domain/property';
import type { StoredAccount } from '../../services/db';
import { DEMO_PASSWORD, DEMO_PEOPLE, demoService } from '../../services/demoService';
import { reviewService } from '../../services/reviewService';
import { DocumentList } from '../../ui/files';
import { ConfirmButton, dateTime, Problem, useAction } from '../../ui/form';
import { useData, usePageTitle } from '../../ui/hooks';
import { Summary } from '../account/Summary';

type Act = { label: string; run: (note: string) => void; needsNote?: boolean; when: boolean };

function Item({ id, title, meta, children, actions }: { id: string; title: string; meta: string; children: ReactNode; actions: Act[] }) {
  const [note, setNote] = useState('');
  const { problem, run } = useAction();
  const history = reviewService.snapshot().audit.filter((a) => a.subject === id);
  const available = actions.filter((a) => a.when);
  return (
    <li>
      <details>
        <summary><strong>{title}</strong> <span className="h-muted">{meta}</span></summary>
        {children}
        {available.length > 0 && (
          <>
            <Textarea id={`note-${id}`} name="note" label="Note to the seller, needed to ask, reject, suspend or remove" rows={2} value={note} onChange={(e) => setNote(e.target.value)} />
            <div className="h-actions-row">
              {available.map((a) => (
                <Button key={a.label} type="button" size="sm" variant={a.needsNote ? 'outline' : 'primary'} onClick={() => run(() => a.run(note)).then((ok) => ok && setNote(''))}>{a.label}</Button>
              ))}
            </div>
          </>
        )}
        <Problem message={problem} />
        {history.length > 0 && (
          <ul className="h-history">
            {history.map((h, i) => <li key={i}>{dateTime(h.on)}: {h.action}{h.note && ` (“${h.note}”)`}</li>)}
          </ul>
        )}
      </details>
    </li>
  );
}

function SellerItem({ account }: { account: StoredAccount }) {
  const p = account.profile;
  const status = account.verification;
  return (
    <Item
      id={account.id}
      title={publicName(account)}
      meta={`${account.category}, ${status}`}
      actions={[
        { label: 'Verify seller', when: status === 'submitted', run: () => reviewService.verifySeller(account.id) },
        { label: 'Ask for information', when: status === 'submitted', needsNote: true, run: (n) => reviewService.requestSellerInfo(account.id, n) },
        { label: 'Reject', when: status === 'submitted' || status === 'verified', needsNote: true, run: (n) => reviewService.rejectSeller(account.id, n) },
      ]}
    >
      <p>{[account.name, account.email, account.phone, p?.registrationNumber, p?.address, p?.state].filter(Boolean).join(', ')}</p>
      {account.response && <p><strong>Seller’s reply:</strong> {account.response}</p>}
      <DocumentList documents={p?.documents ?? []} open={reviewService.openFile} />
    </Item>
  );
}

function PropertyItem({ record, seller }: { record: PropertyRecord; seller: StoredAccount }) {
  const s = record.review.status;
  const published = record.publication === 'published';
  const blockers = publicationBlockers(record, seller);
  const checkable = s === 'in-review' || (s === 'approved' && !!record.live && record.live.check !== 'review-completed');
  return (
    <Item
      id={record.id}
      title={`${record.reference} ${record.details.title || 'Untitled'}`}
      meta={`${publicName(seller)}, ${listingStatus(record).label}`}
      actions={[
        { label: 'Start review', when: s === 'submitted', run: () => reviewService.startReview(record.id) },
        { label: 'Record checks completed', when: checkable, run: () => reviewService.completeChecks(record.id) },
        { label: 'Approve submission', when: s === 'in-review', run: () => reviewService.approve(record.id) },
        { label: 'Publish', when: !blockers.length && (!published || JSON.stringify(record.live?.details) !== JSON.stringify(record.details)), run: () => reviewService.publish(record.id) },
        { label: 'Ask for information', when: s === 'submitted' || s === 'in-review', needsNote: true, run: (n) => reviewService.requestInfo(record.id, n) },
        { label: 'Reject', when: s === 'submitted' || s === 'in-review', needsNote: true, run: (n) => reviewService.reject(record.id, n) },
        { label: 'Suspend', when: published, needsNote: true, run: (n) => reviewService.suspend(record.id, n) },
        { label: 'Remove', when: record.publication !== 'removed' && !!record.live, needsNote: true, run: (n) => reviewService.remove(record.id, n) },
      ]}
    >
      <p>Checks on this version: {record.check ? PROPERTY_CHECKS[record.check].label : 'none'}. Publication: {record.publication}.</p>
      {record.review.response && <p><strong>Seller’s reply:</strong> {record.review.response}</p>}
      <Summary record={record} />
      <DocumentList documents={record.documents} open={reviewService.openFile} />
    </Item>
  );
}

function Group({ title, count, children }: { title: string; count: number; children: ReactNode }) {
  return (
    <section>
      <h2>{title} ({count})</h2>
      {count ? <ul className="h-desk">{children}</ul> : <p className="h-muted">Nothing here.</p>}
    </section>
  );
}

export function ReviewDesk() {
  usePageTitle('Local review desk');
  useData();
  const { accounts, properties, reports, outbox } = reviewService.snapshot();
  const owner = (p: PropertyRecord) => accounts.find((a) => a.id === p.sellerId)!;
  const sellers = accounts.filter((a) => a.role === 'seller' && !a.id.startsWith('seed-'));
  const waitingSellers = sellers.filter((a) => a.verification === 'submitted');
  const queue = properties.filter((p) => p.review.status === 'submitted' || p.review.status === 'in-review' || (p.review.status === 'approved' && p.publication !== 'published' && p.publication !== 'removed' && p.publication !== 'withdrawn'));
  const others = properties.filter((p) => !queue.includes(p) && p.review.status !== 'draft');
  const buyers = accounts.filter((a) => a.role === 'buyer');
  const open = reports.filter((r) => r.status === 'open');

  return (
    <main id="main" className="h-page nds-container h-desk-page">
      <h1>Local review desk</h1>
      <p>Development tool standing in for the HMIP Admin Portal. Decisions apply to data on this device only. <a className="nds-link" href="/">Back to the platform</a></p>

      <Group title="Sellers to verify" count={waitingSellers.length}>
        {waitingSellers.map((a) => <SellerItem key={a.id} account={a} />)}
      </Group>
      <Group title="Properties to review or publish" count={queue.length}>
        {queue.map((p) => <PropertyItem key={p.id} record={p} seller={owner(p)} />)}
      </Group>
      <Group title="Open reports" count={open.length}>
        {open.map((r) => (
          <Item key={r.id} id={r.id} title={`${r.listingReference}: ${r.reason}`} meta={dateTime(r.createdOn)} actions={[{ label: 'Close report', when: true, run: (n) => reviewService.closeReport(r.id, n) }]}>
            <p>{r.details}</p>
            {r.contact && <p>Contact: {r.contact}</p>}
          </Item>
        ))}
      </Group>
      <Group title="Other listings" count={others.length}>
        {others.map((p) => <PropertyItem key={p.id} record={p} seller={owner(p)} />)}
      </Group>
      <Group title="Other sellers" count={sellers.length - waitingSellers.length}>
        {sellers.filter((a) => a.verification !== 'submitted').map((a) => <SellerItem key={a.id} account={a} />)}
      </Group>
      <Group title="Buyers" count={buyers.length}>
        {buyers.map((a) => (
          <Item key={a.id} id={a.id} title={a.name} meta={`${a.email}, ${a.verification === 'verified' ? 'verified' : 'not verified'}`} actions={[{ label: 'Mark verified', when: a.verification !== 'verified', run: () => reviewService.verifyBuyer(a.id) }]}>
            <p>{a.phone}</p>
          </Item>
        ))}
      </Group>
      <Group title="Emails that would have been sent" count={outbox.length}>
        {outbox.slice(0, 10).map((m, i) => <li key={i}><strong>{m.to}</strong>: {m.body} <span className="h-muted">{dateTime(m.on)}</span></li>)}
      </Group>

      <section>
        <h2>Start again</h2>
        <ConfirmButton question="Delete all accounts, listings and files created on this device?" confirm="Reset" onConfirm={() => reviewService.reset()}>Reset sample data</ConfirmButton>
        <ConfirmButton question="Reset everything on this device and add the demonstration accounts?" confirm="Reset and add" onConfirm={() => demoService.load()}>Reset and add demonstration accounts</ConfirmButton>
        <p className="h-muted">Password for every demonstration account: <strong>{DEMO_PASSWORD}</strong></p>
        <ul>
          {DEMO_PEOPLE.map((p) => <li key={p.email}><strong>{p.email}</strong>: {p.role}, {p.name}. {p.note}</li>)}
        </ul>
      </section>
    </main>
  );
}
