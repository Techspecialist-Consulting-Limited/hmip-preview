import { partners } from '../data/partners';
import { Reveal } from './motion';

/** Partner logos. The names are in the alt text, so the row reads as a list. */
export function Partners() {
  return (
    <section className="h-partners" aria-labelledby="partners-title">
      <Reveal className="nds-container">
        <h2 id="partners-title">Our partners</h2>
        <ul className="h-partners__list">
          {partners.map((p) => (
            <li key={p.name}>
              <img src={p.logo} alt={p.name} loading="lazy" decoding="async" draggable={false} />
            </li>
          ))}
        </ul>
      </Reveal>
    </section>
  );
}
