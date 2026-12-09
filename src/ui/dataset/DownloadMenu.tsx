import { Icon } from '../icons';
import { usePopover } from './popover';

export interface DownloadItem {
  label: string;
  note?: string;
  onSelect?: () => void;
  href?: string;
}

/** One button that offers each file the dataset can give, and says what is in it. */
export function DownloadMenu({ items, tone = 'light' }: { items: DownloadItem[]; tone?: 'light' | 'solid' }) {
  const { open, setOpen, root } = usePopover();
  return (
    <div className="h-dl" ref={root}>
      <button type="button" className={`h-btn ${tone === 'light' ? 'h-btn--light' : 'h-btn--solid'}`} aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Icon name="upload" size={18} /> Download data
      </button>
      <ul className="h-dl__menu" data-open={open} hidden={!open}>
        {items.map((it) => (
          <li key={it.label}>
            {it.href ? (
              <a href={it.href} download onClick={() => setOpen(false)}>
                <strong>{it.label}</strong>{it.note && <span>{it.note}</span>}
              </a>
            ) : (
              <button type="button" onClick={() => { it.onSelect?.(); setOpen(false); }}>
                <strong>{it.label}</strong>{it.note && <span>{it.note}</span>}
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
