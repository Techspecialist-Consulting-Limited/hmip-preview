import { formatNaira } from '../../domain/format';
import type { PropertyRecord } from '../../domain/property';
import { StoredImage } from '../../ui/files';
import { offer } from '../../ui/PropertyCard';

/** What the seller has entered, as it will be reviewed. */
export function Summary({ record, hideAvailability }: { record: PropertyRecord; hideAvailability?: boolean }) {
  const d = record.details;
  const facts: [string, string | number | undefined][] = [
    ['Title', d.title],
    ['Offer', offer(d)],
    ['Price', d.price ? formatNaira(d.price) : undefined],
    ['Building', d.buildingType],
    ['Stage', d.completion],
    ['Bedrooms', d.bedrooms],
    ['Bathrooms', d.bathrooms],
    ['Toilets', d.toilets],
    ['Size', d.sizeSqm ? `${d.sizeSqm.toLocaleString('en-NG')} m²` : undefined],
    ['Features', d.amenities.join(', ')],
    ['Location', [d.neighbourhood, d.city, d.lga && `${d.lga} LGA`, d.state].filter(Boolean).join(', ')],
    ['Availability', hideAvailability ? undefined : record.availability],
    ['Description', d.description],
  ];
  return (
    <>
      {d.photos.length > 0 && (
        <ul className="h-thumbs">
          {d.photos.map((p, i) => <li key={p.src}><StoredImage src={p.src} alt={`Photograph ${i + 1}`} /></li>)}
        </ul>
      )}
      <dl className="h-facts">
        {facts.filter(([, v]) => v).map(([term, value]) => <div key={term}><dt>{term}</dt><dd>{value}</dd></div>)}
      </dl>
    </>
  );
}
