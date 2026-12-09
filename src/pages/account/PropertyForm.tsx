import { Select } from '../../ui/Select';
import { Breadcrumb, Button, Checkbox, CheckboxGroup, Radio, RadioGroup, Textarea, TextInput } from '@nigerian-design-system/react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router';
import type { Errors } from '../../domain/account';
import { parseAmount } from '../../domain/format';
import { PROPERTY_TYPES, TRANSACTIONS, type PropertyType, type Transaction } from '../../domain/listing';
import { STATES } from '../../domain/places';
import {
  amenityOptions,
  BUILDING_TYPES,
  canEdit,
  canSubmit,
  cleanDetails,
  emptyDetails,
  firstIncompleteStep,
  hasRooms,
  STEPS,
  validateStep,
  type Availability,
  type PropertyDetails,
  type PropertyRecord,
} from '../../domain/property';
import { propertyService } from '../../services/propertyService';
import { DocumentUploader, PhotoUploader } from '../../ui/files';
import { focusFirst, Problem, useAction } from '../../ui/form';
import { usePageTitle } from '../../ui/hooks';
import { MoneyInput } from '../../ui/MoneyInput';
import { NotFound } from '../NotFound';
import { Summary } from './Summary';
import { useWorkspace } from './Workspace';

export function PropertyForm() {
  const { id } = useParams();
  const account = useWorkspace();
  usePageTitle(id ? 'Edit property' : 'Add a property');
  const record = id ? propertyService.get(id) : undefined;
  // Sending locks the form, so the redirect below has to carry the confirmation.
  const sent = useRef(false);

  if (account.verification !== 'verified') return <Navigate to="/account" replace />;
  if (id && !record) return <NotFound />;
  if (record && !canEdit(record)) return <Navigate to={`/account/properties/${record.id}`} state={{ sent: sent.current }} replace />;
  // The new form and its saved draft share one instance, so nothing is lost on first save.
  return <Stages record={record} onSend={() => (sent.current = true)} />;
}

const toInt = (value: string) => Number(value.replace(/\D/g, '')) || 0;

function Stages({ record, onSend }: { record?: PropertyRecord; onSend: () => void }) {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const asked = Math.min(5, Math.max(1, Number(params.get('step')) || 1));
  const step = record ? asked : 1;
  const [details, setDetails] = useState<PropertyDetails>(record?.details ?? emptyDetails());
  const [availability, setAvailability] = useState<Availability>(record?.availability ?? 'Available');
  const [response, setResponse] = useState('');
  const [errors, setErrors] = useState<Errors>({});
  const { problem, run } = useAction();

  useEffect(() => {
    setErrors({});
    window.scrollTo(0, 0);
  }, [step]);

  const set = <K extends keyof PropertyDetails>(key: K, value: PropertyDetails[K]) => setDetails((d) => ({ ...d, [key]: value }));

  /** Saves what is on screen and returns the property's id. */
  function save(): string {
    if (record) {
      if (step < 4) propertyService.save(record.id, details, availability);
      return record.id;
    }
    return propertyService.create(details, availability);
  }

  const goTo = (id: string, next: number) => {
    if (record) setParams({ step: String(next) });
    else navigate(`/account/properties/${id}/edit?step=${next}`, { replace: true });
  };

  function leave() {
    run(() => navigate(`/account/properties/${save()}`));
  }

  function move(next: number) {
    run(() => goTo(save(), next));
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    if (step === 5) {
      run(() => {
        onSend();
        propertyService.submit(record!.id, response);
      });
      return;
    }
    const found = validateStep(step, cleanDetails(step === 4 ? record!.details : details), record?.documents ?? []);
    setErrors(found);
    if (focusFirst(found, { buildingType: 'buildingType-0', completion: 'completion-0' })) move(step + 1);
  }

  const text = (key: 'title' | 'city' | 'lga' | 'neighbourhood', label: string, hint?: string) => (
    <TextInput id={key} name={key} label={label} hint={hint} value={details[key]} errorMessage={errors[key]} onChange={(e) => set(key, e.target.value)} />
  );
  const number = (key: 'bedrooms' | 'bathrooms' | 'toilets' | 'sizeSqm', label: string, optional?: boolean) => (
    <TextInput id={key} name={key} label={label} inputMode="numeric" optional={optional} value={details[key] ? String(details[key]) : ''} errorMessage={errors[key]} onChange={(e) => set(key, toInt(e.target.value))} />
  );
  const choices = <T extends string>(key: 'buildingType' | 'completion', legend: string, options: T[]) => (
    <RadioGroup legend={legend} errorMessage={errors[key]}>
      {options.map((o, i) => <Radio key={o} id={`${key}-${i}`} name={key} label={o} checked={details[key] === o} onChange={() => set(key, o as never)} />)}
    </RadioGroup>
  );

  const incomplete = record ? firstIncompleteStep(record.details, record.documents) : 1;

  return (
    <>
      <Breadcrumb items={[{ label: 'My properties', href: '/account/properties' }]} current={record?.details.title || 'New property'} />
      <ol className="h-steps">
        {STEPS.map((label, i) => (
          <li key={label} aria-current={step === i + 1 ? 'step' : undefined}>
            {record && step !== i + 1 ? <button type="button" onClick={() => move(i + 1)}>{label}</button> : <span>{label}</span>}
          </li>
        ))}
      </ol>
      <p className="h-muted h-steps__count">Step {step} of {STEPS.length}</p>
      <h1>{STEPS[step - 1]}</h1>
      {record?.review.message && record.review.status !== 'approved' && (
        <div className="h-callout"><strong>From HMIP</strong><p>{record.review.message}</p></div>
      )}

      <form className="h-fields" onSubmit={submit} noValidate>
        {step === 1 && (
          <>
            <Select id="transaction" name="transaction" label="Are you selling or renting it out?" value={details.transaction} onChange={(e) => { set('transaction', e.target.value as Transaction); setAvailability('Available'); }}>
              {TRANSACTIONS.map((t) => <option key={t} value={t}>{t === 'For sale' ? 'Selling' : 'Renting out'}</option>)}
            </Select>
            <Select id="type" name="type" label="Property type" value={details.type} onChange={(e) => set('type', e.target.value as PropertyType)}>
              {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
            </Select>
            {text('title', 'Property name', 'For example, 3-bedroom terraced house. Leave out the location.')}
            <Textarea id="description" name="description" label="Description" rows={6} maxLength={2000} value={details.description} errorMessage={errors.description} onChange={(e) => set('description', e.target.value)} />
            {!record?.live && (
              <Select id="availability" name="availability" label="Availability" value={availability} onChange={(e) => setAvailability(e.target.value as Availability)}>
                <option>Available</option>
                <option>Under offer</option>
              </Select>
            )}
          </>
        )}
        {step === 2 && (
          <>
            <Select id="state" name="state" label="State" value={details.state} errorMessage={errors.state} onChange={(e) => set('state', e.target.value)}>
              <option value="">Choose a state</option>
              {STATES.map((s) => <option key={s}>{s}</option>)}
            </Select>
            {text('city', 'City or town')}
            {text('lga', 'Local government area')}
            {text('neighbourhood', 'Neighbourhood', 'The district or estate. Do not enter the house number.')}
          </>
        )}
        {step === 3 && (
          <>
            {details.type === 'House' && choices('buildingType', 'Kind of house', BUILDING_TYPES)}
            {hasRooms(details.type) && <div className="h-fields__row">{number('bedrooms', 'Bedrooms')}{number('bathrooms', 'Bathrooms')}{number('toilets', 'Toilets', true)}</div>}
            {details.type === 'Commercial property' && number('toilets', 'Toilets', true)}
            {number('sizeSqm', details.type === 'Land' ? 'Land size (m²)' : 'Floor area (m²)')}
            {details.type !== 'Land' && details.transaction === 'For sale' && choices('completion', 'Building stage', ['Completed', 'Under construction'])}
            <CheckboxGroup legend="Features">
              {amenityOptions(details.type).map((a) => (
                <Checkbox key={a} id={`amenity-${a.replaceAll(' ', '-')}`} label={a} checked={details.amenities.includes(a)} onChange={(e) => set('amenities', e.target.checked ? [...details.amenities, a] : details.amenities.filter((x) => x !== a))} />
              ))}
            </CheckboxGroup>
            <MoneyInput id="price" label={details.transaction === 'For rent' ? 'Rent for one year' : 'Asking price'} value={details.price ? details.price.toLocaleString('en-NG') : ''} error={errors.price} onChange={(v) => set('price', parseAmount(v))} />
          </>
        )}
        {step === 4 && record && (
          <>
            <PhotoUploader
              photos={record.details.photos}
              onAdd={(f) => propertyService.addPhoto(record.id, f)}
              onRemove={(src) => propertyService.removePhoto(record.id, src)}
              onCover={(src) => propertyService.makeCover(record.id, src)}
              error={record.details.photos.length ? '' : errors.photos}
            />
            <DocumentUploader
              documents={record.documents}
              hint="Add the title document, such as a Certificate of Occupancy, and any other document that supports it."
              onAdd={(f, kind) => propertyService.addDocument(record.id, f, kind)}
              onRemove={(docId) => propertyService.removeDocument(record.id, docId)}
              open={propertyService.openDocument}
              error={record.documents.length ? '' : errors.documents}
            />
          </>
        )}
        {step === 5 && record && (
          <>
            <Summary record={record} />
            <p>{record.documents.length} supporting {record.documents.length === 1 ? 'document' : 'documents'}, visible only to you and HMIP.</p>
            {record.review.status === 'info-requested' && (
              <Textarea id="response" name="response" label="Your reply to HMIP" rows={3} value={response} onChange={(e) => setResponse(e.target.value)} />
            )}
            {incomplete > 0 ? (
              <p className="h-callout">
                Some information is missing. Go to <button type="button" className="h-linkbutton" onClick={() => move(incomplete)}>{STEPS[incomplete - 1]}</button>.
              </p>
            ) : canSubmit(record) ? (
              <p>By sending this, you confirm that the information is accurate and that you have the right to sell or rent out this property.</p>
            ) : (
              <p className="h-callout">You have not changed anything since this was approved.</p>
            )}
          </>
        )}

        <Problem message={problem} />
        <div className="h-actions-row">
          {step > 1 && <Button type="button" variant="outline" onClick={() => move(step - 1)}>Back</Button>}
          {step < 5 ? <Button type="submit">Continue</Button> : <Button type="submit" disabled={incomplete > 0 || !canSubmit(record!)}>Send for review</Button>}
          <Button type="button" variant="tertiary" onClick={leave}>Save and close</Button>
        </div>
      </form>
    </>
  );
}
