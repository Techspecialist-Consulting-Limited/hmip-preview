import { loanProgrammes } from '../data/loanProgrammes';
import { photos } from '../data/photos';
import { datasets } from '../data/market/datasets';
import { usePageTitle } from '../ui/hooks';
import { PageHero } from '../ui/PageHero';

export function About() {
  usePageTitle('About HMIP');
  const publishers = datasets.map((d) => ({ label: d.source.organisation, url: d.source.id === 'world-bank' ? 'https://data.worldbank.org/?locations=NG' : d.source.url }));
  const all = [...publishers, ...loanProgrammes.flatMap((p) => p.sources)];
  const sources = [...new Map(all.map((s) => [s.label, s])).values()];
  const credits = Object.values(photos);
  return (
    <>
    <PageHero title="About HMIP" lead="The Housing Market Information Platform (HMIP) brings property listings, housing data, home loan information and guides together in one place." />
    <div className="h-body nds-container h-prose">
      <h2>Why HMIP exists</h2>
      <p>
        Finding a home, understanding the housing market and getting a home loan involve information that is spread across
        many places. HMIP puts it where an ordinary person can find it, with the source shown.
      </p>
      <h2>What you can do</h2>
      <ul>
        <li><a className="nds-link" href="/homes">Find properties</a> for sale or rent, without an account.</li>
        <li><a className="nds-link" href="/market">Explore housing data</a> and <a className="nds-link" href="/market/prices">compare property prices</a>.</li>
        <li><a className="nds-link" href="/finance">Estimate your home budget</a> and compare home loans.</li>
        <li>Use the <a className="nds-link" href="/directory">directory</a> and <a className="nds-link" href="/resources">guides</a> to find the right organisation and prepare.</li>
        <li><a className="nds-link" href="/sell">List a property</a> as an owner, agent or developer.</li>
      </ul>
      <h2>Who runs HMIP</h2>
      <p>
        HMIP is a platform of the Nigeria Mortgage Refinance Company (NMRC). NMRC buys home loans from lenders so that they
        can lend again. Contact details are on{' '}
        <a className="nds-link" href="https://nmrc.com.ng/" target="_blank" rel="noreferrer">nmrc.com.ng</a>.
      </p>
      <h2>Where the information comes from</h2>
      <p>
        Housing figures are copied from the publications of the organisations listed under data sources, with their year
        and definition. Advertised prices come from properties listed on HMIP and are not official statistics. Loan terms
        come from the lenders’ own pages.
      </p>
      <h2>What the checks on a listing mean</h2>
      <p>
        HMIP checks the seller’s identity and reviews the documents submitted for each property. These checks do not guarantee who owns a property.
        HMIP shows a land registry check only when one has been recorded. Read{' '}
        <a className="nds-link" href="/resources/what-property-checks-mean">what HMIP’s checks mean</a> and{' '}
        <a className="nds-link" href="/resources/check-before-you-pay">how to check a property before you pay</a>.
      </p>
      <h2 id="sources">Data sources</h2>
      <ul>
        {sources.map((s) => (
          <li key={s.label}><a className="nds-link" href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>
        ))}
      </ul>
      <h2 id="credits">Photograph credits</h2>
      <ul>
        {credits.map((p) => (
          <li key={p.place}>
            {p.place}: <a className="nds-link" href={p.page} target="_blank" rel="noreferrer">{p.author}, {p.licence}</a>
          </li>
        ))}
      </ul>
    </div>
    </>
  );
}
