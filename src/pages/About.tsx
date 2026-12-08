import { loanProgrammes } from '../data/loanProgrammes';
import { photos, propertyPhotoCredit } from '../data/photos';
import { indicators } from '../data/statistics';
import { usePageTitle } from '../ui/hooks';

export function About() {
  usePageTitle('About HMIP');
  const all = [...indicators.map((i) => i.source), ...loanProgrammes.map((p) => p.source)];
  const sources = [...new Map(all.map((s) => [s.label, s])).values()];
  const credits = [...Object.values(photos), { ...propertyPhotoCredit, place: 'Property pictures (cropped)' }];
  return (
    <div className="h-page nds-container h-prose">
      <h1>About HMIP</h1>
      <p className="h-lead">
        The Housing Market Information Platform brings together property listings, housing data, home finance and guidance,
        so you can make a housing decision with the facts in front of you.
      </p>
      <p>
        HMIP is a Nigeria Mortgage Refinance Company platform. For enquiries, visit{' '}
        <a className="nds-link" href="https://nmrc.com.ng/" target="_blank" rel="noreferrer">nmrc.com.ng</a>.
      </p>
      <h2 id="sources">Data sources</h2>
      <ul>
        {sources.map((s) => (
          <li key={s.label}><a className="nds-link" href={s.url} target="_blank" rel="noreferrer">{s.label}</a></li>
        ))}
      </ul>
      <h2>Photographs</h2>
      <ul>
        {credits.map((p) => (
          <li key={p.place}>
            {p.place}: <a className="nds-link" href={p.page} target="_blank" rel="noreferrer">{p.author}, {p.licence}</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
