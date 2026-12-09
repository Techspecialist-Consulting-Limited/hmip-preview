import type { ReactNode } from 'react';
import { Link } from 'react-router';

interface Props {
  title: string;
  description: string;
  /** Publisher and year, in one line. */
  source: string;
  /** One short line that must stay with the data, such as "Illustrative figures". */
  note?: string;
  action?: ReactNode;
}

/** A short introduction to one dataset. The data follows at once; the method waits in its own view. */
export function DatasetHero({ title, description, source, note, action }: Props) {
  return (
    <section className="h-dhero" aria-labelledby="dataset-title">
      <div className="nds-container h-dhero__inner">
        <div className="h-dhero__text">
          <nav aria-label="Breadcrumb" className="h-dhero__crumbs">
            <Link to="/market/data-bank">Data Bank</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{title}</span>
          </nav>
          <h1 id="dataset-title">{title}</h1>
          <p className="h-dhero__lead">{description}</p>
          <p className="h-dhero__source">{source}{note ? ` · ${note}` : ''}</p>
        </div>
        {action && <div className="h-dhero__action">{action}</div>}
      </div>
    </section>
  );
}
