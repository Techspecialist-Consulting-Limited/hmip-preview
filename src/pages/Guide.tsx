import { Breadcrumb } from '@nigerian-design-system/react';
import { useParams } from 'react-router';
import { guides } from '../data/guides';
import { usePageTitle } from '../ui/hooks';
import { PageHero } from '../ui/PageHero';
import { NotFound } from './NotFound';

export function Guide() {
  const { slug } = useParams();
  const guide = guides.find((g) => g.slug === slug);
  usePageTitle(guide?.title);
  if (!guide) return <NotFound />;
  return (
    <>
    <PageHero title={guide.title} lead={guide.summary} />
    <article className="h-body nds-container h-prose">
      <Breadcrumb items={[{ label: 'Resources', href: '/resources' }]} current={guide.title} />
      {guide.sections.map((s) => (
        <section key={s.heading}>
          <h2>{s.heading}</h2>
          <ul>{s.points.map((p) => <li key={p}>{p}</li>)}</ul>
        </section>
      ))}
      {guide.source && (
        <p className="h-note">
          Source: <a className="nds-link" href={guide.source.url} target="_blank" rel="noreferrer">{guide.source.label}</a>
        </p>
      )}
    </article>
    </>
  );
}
