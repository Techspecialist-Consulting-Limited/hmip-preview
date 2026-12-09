import { Select } from '../../ui/Select';
import { Alert, Breadcrumb, Button } from '@nigerian-design-system/react';
import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { PROPERTY_CHECKS } from '../../domain/listing';
import { availabilityOptions, canDelete, canDiscard, canEdit, canSubmit, listingStatus, type Availability, type PropertyRecord } from '../../domain/property';
import { propertyService } from '../../services/propertyService';
import { DocumentList } from '../../ui/files';
import { ConfirmButton, date, Problem, useAction } from '../../ui/form';
import { usePageTitle } from '../../ui/hooks';
import { NotFound } from '../NotFound';
import { Summary } from './Summary';
import { useWorkspace } from './Workspace';

const PUBLICATION = { unpublished: 'Not published', published: 'Published', withdrawn: 'Taken offline', suspended: 'Suspended', removed: 'Removed' };
const REVIEW = { draft: 'Not sent', submitted: 'Waiting to be reviewed', 'in-review': 'Being reviewed', 'info-requested': 'More information needed', approved: 'Approved', rejected: 'Not approved' };

export function PropertyManage() {
  const { id = '' } = useParams();
  const record = propertyService.get(id);
  usePageTitle(record?.details.title);
  if (!record) return <NotFound />;
  return <Manage key={id} record={record} />;
}

function Manage({ record }: { record: PropertyRecord }) {
  const account = useWorkspace();
  const navigate = useNavigate();
  const justSent = (useLocation().state as { sent?: boolean } | null)?.sent && record.review.status === 'submitted';
  const [availability, setAvailability] = useState<Availability>(record.availability);
  const { problem, run } = useAction();
  const status = listingStatus(record);
  const verified = account.verification === 'verified';
  const edit = `/account/properties/${record.id}/edit`;
  const check = record.review.status === 'approved' ? record.live?.check ?? record.check : record.check;

  return (
    <>
      <Breadcrumb items={[{ label: 'My properties', href: '/account/properties' }]} current={record.reference} />
      <h1>{record.details.title || 'Untitled property'}</h1>
      {justSent && (
        <div role="status"><Alert status="success" title="Sent for review" message={`Your reference is ${record.reference}. HMIP will review it and tell you the result.`} /></div>
      )}
      <p className={`h-status h-status--${status.tone} h-lead`}>{status.label}</p>
      <p>{status.next}</p>
      {record.review.message && record.review.status !== 'approved' && (
        <div className="h-callout">
          <strong>From HMIP</strong>
          <p>{record.review.message}</p>
        </div>
      )}

      <div className="h-actions-row">
        {verified && canEdit(record) && canSubmit(record) && <Button href={`${edit}?step=5`}>{record.review.status === 'info-requested' ? 'Reply and send again' : 'Review and send'}</Button>}
        {verified && canEdit(record) && <Button href={edit} variant="outline">{record.live ? 'Change details' : 'Edit details'}</Button>}
        {record.publication === 'published' && <Button href={`/homes/${record.id}`} variant="tertiary">View public listing</Button>}
      </div>

      {record.live && record.review.status !== 'approved' && record.publication === 'published' && (
        <p className="h-note">Buyers still see the version published on {date(record.live.updatedOn)}.</p>
      )}

      {record.live && record.publication !== 'removed' && verified && (
        <form className="h-upload__add" onSubmit={(e) => { e.preventDefault(); run(() => propertyService.setAvailability(record.id, availability)); }}>
          <Select id="availability" name="availability" label="Availability" value={availability} onChange={(e) => setAvailability(e.target.value as Availability)}>
            {availabilityOptions(record.live.details.transaction).map((a) => <option key={a}>{a}</option>)}
          </Select>
          <Button type="submit" variant="outline" disabled={availability === record.availability}>Update availability</Button>
        </form>
      )}

      {verified && canDiscard(record) && (
        <ConfirmButton question="Discard your changes and keep the published version?" confirm="Discard changes" onConfirm={() => run(() => propertyService.discardChanges(record.id))}>Discard changes</ConfirmButton>
      )}

      <h2>Status</h2>
      <dl className="h-facts">
        <div><dt>Submission</dt><dd>{REVIEW[record.review.status]}</dd></div>
        <div><dt>Property checks</dt><dd>{check ? PROPERTY_CHECKS[check].label : 'None yet'}</dd></div>
        <div><dt>Publication</dt><dd>{PUBLICATION[record.publication]}</dd></div>
        <div><dt>Availability</dt><dd>{record.availability}</dd></div>
      </dl>

      <h2>Details</h2>
      <Summary record={record} hideAvailability />
      <h2>Supporting documents</h2>
      {record.documents.length ? <DocumentList documents={record.documents} open={propertyService.openDocument} /> : <p>None added yet.</p>}

      <Problem message={problem} />
      <div className="h-actions-row h-actions-row--end">
        {record.publication === 'published' && (
          <ConfirmButton question="Take this property offline? Publishing it again needs a review." confirm="Take offline" onConfirm={() => run(() => propertyService.withdraw(record.id))}>Take offline</ConfirmButton>
        )}
        {canDelete(record) && (
          <ConfirmButton question="Delete this draft and its files?" confirm="Delete" onConfirm={() => run(async () => { navigate('/account/properties'); await propertyService.remove(record.id); })}>Delete draft</ConfirmButton>
        )}
      </div>
    </>
  );
}
