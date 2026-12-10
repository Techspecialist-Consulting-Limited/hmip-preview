import { Button } from '@nigerian-design-system/react';
import { Navigate } from 'react-router';
import { enquiryService } from '../../services/enquiryService';
import { listingStatus } from '../../domain/property';
import { propertyService } from '../../services/propertyService';
import { usePageTitle } from '../../ui/hooks';
import { PropertyRows } from './Properties';
import { useWorkspace } from './Workspace';

const NEXT_STEP = {
  'not-submitted': ['Verify your account', 'HMIP checks who you are before you can list a property. You will need a document that supports your details.', 'Start verification'],
  submitted: ['HMIP is checking your details', 'You can list properties once your account is verified. There is nothing more to do for now.', 'See what you sent'],
  'info-requested': ['HMIP needs more information', '', 'Reply to HMIP'],
  rejected: ['Your account was not verified', '', 'Correct your details'],
};

function Count({ href, value, label, urgent }: { href: string; value: number; label: string; urgent?: boolean }) {
  return (
    <li>
      <a href={href} data-urgent={urgent || undefined}>
        <strong>{value}</strong>
        <span>{label}</span>
      </a>
    </li>
  );
}

export function Overview() {
  usePageTitle('Overview');
  const account = useWorkspace();
  if (account.role !== 'seller') return <Navigate to="/account/enquiries" replace />;

  if (account.verification !== 'verified') {
    const [title, text, action] = NEXT_STEP[account.verification];
    return (
      <>
        <h1>{title}</h1>
        <p className="h-lead">{text || account.reviewMessage}</p>
        <p><Button href="/account/verification" variant={account.verification === 'submitted' ? 'outline' : 'primary'}>{action}</Button></p>
      </>
    );
  }

  const properties = propertyService.mine();
  const attention = properties.filter((p) => listingStatus(p).tone === 'action');
  const online = properties.filter((p) => listingStatus(p).tone === 'live');
  const unanswered = enquiryService.mine().filter((e) => e.messages.at(-1)?.from === 'buyer');

  if (!properties.length) {
    return (
      <>
        <h1>Add your first property</h1>
        <p className="h-lead">Your account is verified. You will need photographs and title documents. You can save and finish later.</p>
        <p><Button href="/account/properties/new">Add a property</Button></p>
      </>
    );
  }

  return (
    <>
      <div className="h-section__head">
        <h1>Overview</h1>
        <Button href="/account/properties/new">Add a property</Button>
      </div>
      <ul className="h-counts">
        <Count href="/account/properties" value={online.length} label={online.length === 1 ? 'Property buyers can see' : 'Properties buyers can see'} />
        <Count href="/account/properties" value={attention.length} label={attention.length === 1 ? 'Property needs your action' : 'Properties need your action'} urgent={attention.length > 0} />
        <Count href="/account/enquiries" value={unanswered.length} label={unanswered.length === 1 ? 'Enquiry waiting for your reply' : 'Enquiries waiting for your reply'} urgent={unanswered.length > 0} />
      </ul>
      <h2 className="h-subheading">{attention.length ? 'Needs your action' : 'Recently updated'}</h2>
      <PropertyRows properties={attention.length ? attention : properties.slice(0, 3)} />
    </>
  );
}
