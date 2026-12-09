import { CountUp, Reveal } from './motion';

export interface Stat {
  id: string;
  /** The figure as printed, such as "14.9 million" or "70.4%". */
  text: string;
  /** What the figure counts. */
  meaning: string;
  /** Year and short source name. */
  source: string;
  /** Where the figure is explored inside HMIP. */
  href: string;
}

/** Figures in a row. Each reads figure, meaning, then year and source, so rows line up whatever the wording. */
export function StatStrip({ stats, tone = 'dark' }: { stats: Stat[]; tone?: 'dark' | 'light' }) {
  return (
    <Reveal as="ul" stagger className={`h-stats h-stats--${tone}`}>
      {stats.map((f) => {
        const [number = '', ...unit] = f.text.split(' ');
        return (
          <li key={f.id} className="h-stat">
            <p className="h-stat__figure"><CountUp text={number} />{unit.length > 0 && <span className="h-stat__unit"> {unit.join(' ')}</span>}</p>
            <p className="h-stat__meaning"><a href={f.href}>{f.meaning}</a></p>
            <p className="h-stat__source">{f.source}</p>
          </li>
        );
      })}
    </Reveal>
  );
}
