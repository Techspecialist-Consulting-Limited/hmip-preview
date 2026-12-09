import { Link } from 'react-router';
import { indicatorById } from '../../data/market/indicators';
import { formatValue, latest } from '../../domain/indicators';
import { ahcn } from '../../data/market/ahcn';
import { ranked, resolve, rowsFor, summarise, formatMeasure } from '../../domain/tables';
import { Bars, LineChart, Proportion } from '../../ui/charts';
import { SourceLine } from '../../ui/data';
import { usePageTitle } from '../../ui/hooks';

const get = (id: string) => indicatorById(id)!;

/** A figure with the area it belongs to, ready to print. */
function figure(id: string, area = 'NG') {
  const indicator = get(id);
  const found = latest(indicator, area);
  return { indicator, ...found, text: formatValue(found.value, indicator.unit) };
}

const explore = (id: string, areas: string[] = []) => `/market/data?indicator=${id}${areas.map((a) => `&area=${a}`).join('')}`;

/** Headline figures for the page introduction. The sections below cover other figures. */
export function overviewStats() {
  const people = figure('population');
  const urban = figure('urban-share');
  const rows = rowsFor(ahcn, resolve(ahcn, { measure: 'completed' }));
  const built = summarise(rows).total;
  return [
    { id: 'population', text: people.text, meaning: 'People living in Nigeria', source: `${people.period}, ${people.indicator.source.organisation}`, href: explore('population') },
    { id: 'urban', text: urban.text, meaning: 'People living in towns and cities', source: `${urban.period}, ${urban.indicator.source.organisation}`, href: explore('urban-share') },
    { id: 'built', text: `${built.toLocaleString('en-NG')} homes`, meaning: 'Completed by state housing corporations in 2024', source: '2024, Association of Housing Corporations of Nigeria', href: '/market/data-bank/housing-construction-by-state-2024' },
  ];
}

export function MarketOverview() {
  usePageTitle('Housing market');
  const deficit = figure('deficit');
  const own = figure('own');
  const rent = figure('rent');
  const [ownUrban, ownRural] = [figure('own', 'urban'), figure('own', 'rural')];
  const urbanShare = get('urban-share');
  const growth = figure('urban-growth');
  const services = [
    ['electricity', 'Electricity'],
    ['water', 'Basic drinking water'],
    ['sanitation', 'Basic sanitation'],
  ] as const;

  const tally = (key: string) => {
    const rows = rowsFor(ahcn, resolve(ahcn, { measure: key }));
    return { top: ranked(rows), sum: summarise(rows) };
  };
  const built = tally('completed');
  const underway = tally('underConstruction');
  const gap = (id: string) => {
    const [u, r] = [figure(id, 'urban').value, figure(id, 'rural').value];
    return `${Math.abs(Math.round((u - r) * 10) / 10)} percentage points ${u >= r ? 'higher' : 'lower'} in towns and cities than in rural areas.`;
  };

  return (
    <>

      <div className="h-overview">
        <section aria-labelledby="need" className="h-overview__need">
          <h2 id="need">Homes Nigeria still needs</h2>
          <p className="h-figure">{deficit.text} homes</p>
          <p>This is an estimate of the additional homes Nigeria needs. It is not a count of people without a home.</p>
          <p>{deficit.indicator.definition.replace('The number of homes Nigeria needs but does not have. ', '')}</p>
          <SourceLine indicator={deficit.indicator} period={deficit.period} />
          <Link className="nds-link" to={explore('deficit')}>How the estimate is made</Link>
        </section>

        <section aria-labelledby="ownership">
          <h2 id="ownership">Owning and renting</h2>
          <p className="h-figure">{own.text}</p>
          <p>of households own the home they live in.</p>
          <Proportion
            label="How households hold their homes"
            parts={[
              { label: 'Own', value: own.value },
              { label: 'Rent', value: rent.value },
              { label: 'Pay no rent', value: Math.round((100 - own.value - rent.value) * 10) / 10 },
            ]}
          />
          <p className="h-note">Pay no rent: households that live in a home they do not own, without paying rent.</p>
          <p>Ownership is {ownRural.text} in rural areas and {ownUrban.text} in towns and cities.</p>
          <SourceLine indicator={own.indicator} period={own.period} />
          <Link className="nds-link" to={explore('own')}>Compare the six geopolitical zones</Link>
        </section>
      </div>

      <section aria-labelledby="services">
        <h2 id="services">Services in urban and rural areas</h2>
        <p>Share of people with each service, in Nigeria, in towns and cities, and in rural areas.</p>
        <div className="h-multiples">
          {services.map(([id, title]) => (
            <div key={id}>
              <h3><Link to={explore(id, ['NG', 'urban', 'rural'])}>{title}</Link></h3>
              <Bars
                label={`${title} by area`}
                max={100}
                bars={['NG', 'urban', 'rural'].map((area) => {
                  const f = figure(id, area);
                  return { label: area === 'NG' ? 'Nigeria' : area === 'urban' ? 'Towns and cities' : 'Rural areas', value: f.value, text: f.text, strong: area === 'NG' };
                })}
              />
              <p className="h-note">{gap(id)}</p>
            </div>
          ))}
        </div>
        {[...new Map(services.map(([id]) => [`${figure(id).period}|${get(id).source.organisation}`, id])).values()].map((id) => (
          <SourceLine key={id} indicator={get(id)} period={figure(id).period} />
        ))}
      </section>

      <section aria-labelledby="people">
        <h2 id="people">People living in towns and cities</h2>
        <p>
          The town and city population grew by {growth.text} in {growth.period}.
        </p>
        <LineChart rows={urbanShare.observations} unit="percent" label="Share of people living in towns and cities" height={220} />
        <SourceLine indicator={urbanShare} period={`${urbanShare.observations[0]!.period} to ${latest(urbanShare).period}`} />
        <Link className="nds-link" to={explore('urban-share')}>Explore population data</Link>
      </section>


      <section aria-labelledby="building">
        <h2 id="building">Homes built by state housing corporations</h2>
        <p>
          {built.sum.reported} states reported {built.sum.total.toLocaleString('en-NG')} homes completed in 2024 and{' '}
          {underway.sum.total.toLocaleString('en-NG')} under construction. The figures cover state housing corporations only.
        </p>
        <Bars
          label="Homes completed in 2024, five largest totals"
          bars={built.top.slice(0, 5).map((r) => ({ label: r.place, value: r.cell.value!, text: formatMeasure(r.cell.value!, ahcn.measures[0]!) }))}
        />
        <p className="h-source">2024, Association of Housing Corporations of Nigeria</p>
        <Link className="nds-link" to="/market/data-bank/housing-construction-by-state-2024">Explore housing construction by state</Link>
      </section>

      <section aria-labelledby="more" className="h-onward">
        <h2 id="more">Continue exploring</h2>
        <ul className="h-links">
          <li><Link to="/market/prices">Compare property prices</Link><p>Asking prices of the properties listed on HMIP.</p></li>
          <li><Link to="/finance">Home loans</Link><p>Estimate your budget and compare home loans.</p></li>
          <li><Link to="/market/data-bank">Data Bank</Link><p>Search, compare and download housing datasets.</p></li>
          <li><Link to="/resources">Research and publications</Link><p>Reports on housing and home finance.</p></li>
        </ul>
      </section>
    </>
  );
}
