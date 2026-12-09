import type { ReactNode } from 'react';
import { photos } from '../data/photos';

interface Props {
  title: string;
  lead?: string;
  /** Short line on the photograph beside the form. */
  panelText: string;
  image?: keyof typeof photos;
  children: ReactNode;
}

/** Sign in, registration and recovery: the form first, with a photograph beside it on wide screens. */
export function AuthLayout({ title, lead, panelText, image = 'abujaHomes', children }: Props) {
  const photo = photos[image];
  return (
    <div className="h-auth">
      <aside className="h-auth__panel" aria-hidden="true">
        <img src={photo.src} alt="" />
        <div className="h-auth__scrim" />
        <p>{panelText}</p>
      </aside>
      <div className="h-auth__main">
        <div className="h-auth__card h-form">
          <h1>{title}</h1>
          {lead && <p className="h-auth__lead" role="status">{lead}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}
