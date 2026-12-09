import { Select } from '../../ui/Select';
import { Button, Textarea, TextInput } from '@nigerian-design-system/react';
import { useState, type FormEvent } from 'react';
import { canEditVerification, emptyProfile, isBusiness, validateProfile, type Errors } from '../../domain/account';
import { STATES } from '../../domain/places';
import { accountService } from '../../services/accountService';
import { propertyService } from '../../services/propertyService';
import { DocumentList, DocumentUploader } from '../../ui/files';
import { focusFirst, Problem, useAction } from '../../ui/form';
import { usePageTitle } from '../../ui/hooks';
import { useWorkspace } from './Workspace';

const STATUS = {
  'not-submitted': ['Verify your account', 'HMIP checks these details before you can list a property. Buyers see only your name or business name.'],
  submitted: ['Verification in progress', 'HMIP is checking your details. You cannot change them during this check.'],
  'info-requested': ['HMIP needs more information', 'Update your details, reply to HMIP and send them again.'],
  verified: ['Your account is verified', 'HMIP has checked who you are. HMIP still checks each property separately.'],
  rejected: ['Your account was not verified', 'You can correct your details and send them again.'],
};

export function Verification() {
  usePageTitle('Profile and verification');
  const account = useWorkspace();
  const business = isBusiness(account.category);
  const profile = account.profile ?? emptyProfile();
  const [values, setValues] = useState({
    businessName: profile.businessName,
    registrationNumber: profile.registrationNumber,
    address: profile.address,
    state: profile.state,
  });
  const [response, setResponse] = useState(account.response ?? '');
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);
  const { problem, run } = useAction();
  const [title, explanation] = STATUS[account.verification];

  const save = () => accountService.saveProfile(values, response);

  function send(event: FormEvent) {
    event.preventDefault();
    const found = validateProfile(account.category, { ...profile, ...values });
    if (account.verification === 'info-requested' && !response.trim()) found.response = 'Reply to HMIP’s request.';
    setErrors(found);
    setSaved(false);
    if (!focusFirst(found, { documents: 'documents', response: 'response' })) return;
    run(() => {
      save();
      accountService.submitVerification();
      window.scrollTo(0, 0);
    });
  }

  const input = (key: 'businessName' | 'registrationNumber' | 'address', label: string, autoComplete?: string) => (
    <TextInput id={key} name={key} label={label} autoComplete={autoComplete} value={values[key]} errorMessage={errors[key]} onChange={(e) => setValues({ ...values, [key]: e.target.value })} />
  );

  return (
    <>
      <h1>{title}</h1>
      <p className="h-lead" role="status">{explanation}</p>
      {account.reviewMessage && account.verification !== 'verified' && (
        <div className="h-callout">
          <strong>From HMIP</strong>
          <p>{account.reviewMessage}</p>
        </div>
      )}

      {canEditVerification(account.verification) ? (
        <form className="h-fields" onSubmit={send} noValidate>
          {business && input('businessName', 'Registered business name', 'organization')}
          {business && input('registrationNumber', 'Business registration number')}
          {input('address', business ? 'Business address' : 'Your address', 'street-address')}
          <Select id="state" name="state" label="State" value={values.state} errorMessage={errors.state} onChange={(e) => setValues({ ...values, state: e.target.value })}>
            <option value="">Choose a state</option>
            {STATES.map((s) => <option key={s}>{s}</option>)}
          </Select>
          <DocumentUploader
            documents={profile.documents}
            kinds={business ? ['Business registration document', 'Other document'] : ['Proof of identity or address', 'Other document']}
            hint={business ? 'Add your business registration document.' : 'Add a document that shows your name or address.'}
            onAdd={accountService.addVerificationDocument}
            onRemove={accountService.removeVerificationDocument}
            open={propertyService.openDocument}
            error={errors.documents}
          />
          {account.verification === 'info-requested' && (
            <Textarea id="response" name="response" label="Your reply to HMIP" rows={3} value={response} errorMessage={errors.response} onChange={(e) => setResponse(e.target.value)} />
          )}
          <Problem message={problem} />
          <div className="h-actions-row">
            <Button type="submit">Send for verification</Button>
            <Button type="button" variant="tertiary" onClick={() => run(save).then(setSaved)}>Save for later</Button>
            <span role="status" className="h-muted">{saved && 'Saved'}</span>
          </div>
        </form>
      ) : (
        <>
          <dl className="h-facts">
            {[
              ['Seller type', account.category],
              ['Name', account.name],
              ['Business name', profile.businessName],
              ['Registration number', profile.registrationNumber],
              ['Address', profile.address],
              ['State', profile.state],
            ].filter(([, v]) => v).map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
          </dl>
          <h2 className="h-subheading">Documents you sent</h2>
          <DocumentList documents={profile.documents} open={propertyService.openDocument} />
          {account.verification === 'verified' && <p><Button href="/account/properties/new">Add a property</Button></p>}
        </>
      )}
    </>
  );
}
