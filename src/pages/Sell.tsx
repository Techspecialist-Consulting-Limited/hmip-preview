import { Navigate } from 'react-router';
import { Icon, type IconName } from '../ui/icons';
import { PageHero } from '../ui/PageHero';
import { Reveal } from '../ui/motion';
import { useAccount, usePageTitle } from '../ui/hooks';

const WHO: [IconName, string, string][] = [
  ['user', 'Property owners', 'Individuals listing a property they own.'],
  ['building', 'Estate agents', 'Agencies listing properties for their clients.'],
  ['home', 'Property developers', 'Companies listing properties they are building or have built.'],
];

const STEPS: [IconName, string, string][] = [
  ['user', 'Create an account', 'Choose whether you are an owner, an agent or a developer.'],
  ['shield', 'Verify your account', 'Send your details and a document that supports them. HMIP checks them.'],
  ['upload', 'Add your property', 'Add its details, photographs and title documents, such as a Certificate of Occupancy.'],
  ['home', 'Get your listing published', 'HMIP reviews the property. If the listing is approved, HMIP publishes it.'],
];

export function Sell() {
  usePageTitle('List a property');
  const account = useAccount();
  // A signed-in seller goes straight to their own work.
  if (account?.role === 'seller') return <Navigate to="/account" replace />;
  return (
    <>
      <PageHero
        image="lagos"
        position="50% 60%"
        title="List your property on HMIP"
        lead="Reach people looking to buy or rent properties in Nigeria."
        actions={
          account ? (
            <p>You are signed in as a buyer. Sign out, then create a seller account with another email address.</p>
          ) : (
            <>
              <a className="h-btn h-btn--light" href="/register?role=seller">Create a seller account</a>
              <a href="/sign-in?next=/account">Already registered? Sign in</a>
            </>
          )
        }
      />
      <div className="nds-container h-body h-sell-page">
        <section aria-labelledby="who-title">
          <h2 id="who-title">Who can list</h2>
          <Reveal as="ul" stagger className="h-who">
            {WHO.map(([icon, title, text]) => (
              <li key={title}>
                <span className="h-services__icon"><Icon name={icon} /></span>
                <div><h3>{title}</h3><p>{text}</p></div>
              </li>
            ))}
          </Reveal>
        </section>
        <section aria-labelledby="how-title">
          <h2 id="how-title">How listing works</h2>
          <Reveal as="ol" stagger className="h-timeline h-timeline--four">
            {STEPS.map(([icon, title, text]) => (
              <li key={title}>
                <span className="h-timeline__icon"><Icon name={icon} size={22} /></span>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </Reveal>
        </section>
        <section aria-labelledby="privacy-title" className="h-privacy">
          <span className="h-services__icon"><Icon name="lock" /></span>
          <div>
            <h2 id="privacy-title">What the public sees</h2>
            <p>
              HMIP publishes only approved listings. A listing shows its price, details, photographs and the checks HMIP has completed.
              Title documents are never shown to the public. Listing approval does not guarantee property ownership.
            </p>
          </div>
        </section>
      </div>
    </>
  );
}
