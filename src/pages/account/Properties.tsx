import { Button } from '@nigerian-design-system/react';
import { formatNaira } from '../../domain/format';
import { listingStatus, type PropertyRecord } from '../../domain/property';
import { propertyService } from '../../services/propertyService';
import { StoredImage } from '../../ui/files';
import { usePageTitle } from '../../ui/hooks';
import { shortLocation } from '../../ui/PropertyCard';
import { useWorkspace } from './Workspace';

export function PropertyRows({ properties }: { properties: PropertyRecord[] }) {
  return (
    <ul className="h-rows h-rows--property">
      {properties.map((p) => {
        const status = listingStatus(p);
        const d = p.details;
        return (
          <li key={p.id}>
            {d.photos[0] ? <StoredImage src={d.photos[0].src} alt="" /> : <span className="h-rows__blank" aria-hidden="true" />}
            <div>
              <h3><a href={`/account/properties/${p.id}`}>{d.title || 'Untitled property'}</a></h3>
              <p className="h-muted">{[d.neighbourhood && shortLocation(d), d.price && formatNaira(d.price), p.reference].filter(Boolean).join(', ')}</p>
            </div>
            <div>
              <p className={`h-status h-status--${status.tone}`}>{status.label}</p>
              <p className="h-muted">{status.next}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function Properties() {
  usePageTitle('My properties');
  const account = useWorkspace();
  const properties = propertyService.mine();
  const verified = account.verification === 'verified';

  return (
    <>
      <div className="h-section__head">
        <h1>My properties</h1>
        {verified && properties.length > 0 && <Button href="/account/properties/new">Add a property</Button>}
      </div>
      {!verified && (
        <p className="h-callout">
          You can add and change properties once your account is verified. <a className="nds-link" href="/account/verification">Profile and verification</a>
        </p>
      )}
      {properties.length ? (
        <>
          <h2 className="nds-sr-only">All properties</h2>
          <PropertyRows properties={properties} />
        </>
      ) : verified && (
        <>
          <p>Nothing here yet. Your drafts, submissions and published listings will appear on this page.</p>
          <p><Button href="/account/properties/new">Add a property</Button></p>
        </>
      )}
    </>
  );
}
