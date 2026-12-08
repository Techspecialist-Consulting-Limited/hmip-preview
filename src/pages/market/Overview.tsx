import { Link } from 'react-router';
import { indicatorById } from '../../data/market/indicators';
import { formatValue, latest } from '../../domain/indicators';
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

export function MarketOverview() {
  usePageTitle('Housing market');
  const deficit = figure('deficit');
  const own = figure('own');
  const rent = figure('rent');
  const [ownUrban, ownRural] = [figure('own', 'urban'), figure('own', 'rural')];
  const urbanShare = get('urban-share');
  const population = figure('population');
  const growth = figure('urban-growth');
  const lending = figure('lending-rate');
  const services = [
    ['electricity', 'Electricity'],
    ['water', 'Basic drinking water'],
    ['sanitation', 'Basic sanitation'],
  ] as const;

  return (
    <>
      <h1>Housing market</h1>
      <p className="h-lead">Key figures on homes in Nigeria. Each shows its year and source.</p>

      <div className="h-overview">
        <section aria-labelledby="need" className="h-overview__need">
          <h2 id="need">Housing deficit</h2>
          <p className="h-figure">{deficit.text} homes</p>
          <p>{deficit.indicator.definition}</p>
          <SourceLine indicator={deficit.indicator} period={deficit.period} />
          <Link className="nds-link" to={explore('deficit')}>About this estimate</Link>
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
              { label: 'Live free of rent', value: Math.round((100 - own.value - rent.value) * 10) / 10 },
            ]}
          />
          <p>Ownership is {ownRural.text} in rural areas and {ownUrban.text} in urban areas.</p>
          <SourceLine indicator={own.indicator} period={own.period} />
          <Link className="nds-link" to={explore('own')}>Compare the six zones</Link>
        </section>
      </div>

      <section aria-labelledby="services">
        <h2 id="services">Services in urban and rural areas</h2>
        <p>Share of people with each service.</p>
        <div className="h-multiples">
          {services.map(([id, title]) => (
            <div key={id}>
              <h3><Link to={explore(id, ['NG', 'urban', 'rural'])}>{title}</Link></h3>
              <Bars
                label={`${title} by area`}
                max={100}
                bars={['NG', 'urban', 'rural'].map((area) => {
                  const f = figure(id, area);
                  return { label: area === 'NG' ? 'Nigeria' : area === 'urban' ? 'Urban' : 'Rural', value: f.value, text: f.text, strong: area === 'NG' };
                })}
              />
            </div>
          ))}
        </div>
        <SourceLine indicator={get('electricity')} period={figure('electricity').period} />
      </section>

      <div className="h-overview">
        <section aria-labelledby="people">
          <h2 id="people">People living in urban areas</h2>
          <p>
            {population.text} people live in Nigeria. The urban population grew by {growth.text} in {growth.period}.
          </p>
          <LineChart rows={urbanShare.observations} unit="percent" label="Share of people living in urban areas" height={220} />
          <SourceLine indicator={urbanShare} period={`${urbanShare.observations[0]!.period} to ${latest(urbanShare).period}`} />
          <Link className="nds-link" to={explore('urban-share')}>Explore population figures</Link>
        </section>

        <section aria-labelledby="finance">
          <h2 id="finance">Cost of borrowing</h2>
          <p className="h-figure">{lending.text}</p>
          <p>Average yearly interest on bank loans. This is not a home loan rate.</p>
          <SourceLine indicator={lending.indicator} period={lending.period} />
          <Link className="nds-link" to="/finance">Compare home loan programmes</Link>
        </section>
      </div>

      <section aria-labelledby="more" className="h-onward">
        <h2 id="more">Go further</h2>
        <ul className="h-links">
          <li><Link to="/market/prices">Property prices</Link><p>Asking prices of the properties listed on HMIP.</p></li>
          <li><Link to="/market/data-bank">Data bank</Link><p>Download these figures with their definitions.</p></li>
          <li><Link to="/resources">Research and publications</Link><p>Reports on housing and home finance.</p></li>
        </ul>
      </section>
    </>
  );
}
