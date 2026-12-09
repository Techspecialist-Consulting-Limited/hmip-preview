import type { ReactNode } from 'react';
import { photos } from '../data/photos';

type PhotoName = keyof typeof photos;

interface Props {
  title: string;
  lead?: string;
  /** Photographic hero when given; otherwise the deep green institutional background. */
  image?: PhotoName;
  /** CSS object-position for the photograph, to keep the useful part in view. */
  position?: string;
  /** Primary and secondary actions, shown under the introduction. */
  actions?: ReactNode;
  /** Content on the right of the introduction, such as key figures. */
  aside?: ReactNode;
  /** Leave room at the bottom for a search panel that overlaps the hero. */
  overlap?: boolean;
  /** Small label above the title, such as the section name. */
  kind?: string;
  id?: string;
  /** A shorter hero with a wider title, for pages that lead with a search. */
  compact?: boolean;
}

/**
 * The introduction to a service page. With an image it is photographic; without, it is the deep green
 * institutional background used for data pages. The homepage keeps its own, larger hero.
 */
export function PageHero({ title, lead, image, position = '50% 50%', actions, aside, overlap, kind, id = 'page-title', compact }: Props) {
  const photo = image ? photos[image] : undefined;
  const small = photo && 'srcSmall' in photo ? (photo as { srcSmall: string }).srcSmall : undefined;
  const classes = ['h-phero', photo ? 'h-phero--photo' : 'h-phero--forest', overlap && 'h-phero--overlap', aside && 'h-phero--aside', compact && 'h-phero--compact'].filter(Boolean).join(' ');
  return (
    <section className={classes} aria-labelledby={id}>
      {photo && (
        <>
          <picture>
            {small && <source media="(max-width: 767px)" srcSet={small} />}
            <img className="h-phero__image" src={photo.src} alt="" style={{ objectPosition: position }} loading="eager" />
          </picture>
          <div className="h-phero__scrim" aria-hidden="true" />
        </>
      )}
      <div className="nds-container h-phero__inner">
        <div className="h-phero__content">
          {kind && <p className="h-phero__kind">{kind}</p>}
          <h1 id={id}>{title}</h1>
          {lead && <p className="h-phero__lead">{lead}</p>}
          {actions && <div className="h-phero__actions">{actions}</div>}
        </div>
        {aside && <div className="h-phero__aside">{aside}</div>}
      </div>
      {photo && <a className="h-phero__credit" href="/about#credits">Photo credit</a>}
    </section>
  );
}
