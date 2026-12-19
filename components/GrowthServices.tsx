import { useState } from 'react';
import { Link } from 'react-router-dom';
import { EXAMPLES, INFRASTRUCTURE } from '../data/growth';
import { AGENCY_SERVICES, VERTICALS, type VerticalKey } from '../data/unbound';
import { localePath, useLang, useLinkLocation } from '../lib/i18n';
import { entryQuery } from '../lib/social';
import { Arrow } from './Artwork';
import '../growth.css';

function showVertical(key: VerticalKey) {
  const details = document.getElementById('unbound-' + key);
  if (details instanceof HTMLDetailsElement) {
    details.open = true;
    details.querySelector('summary')?.focus({ preventScroll: true });
    details.scrollIntoView({ block: 'start' });
  }
}

export function GrowthServices() {
  const lang = useLang();
  const es = lang === 'es';
  const { search } = useLinkLocation();
  const query = entryQuery(search, 'home');
  const [selected, select] = useState(0);

  return (
    <>
      <section className="frame growth" id="services">
        <div className="growth__intro">
          <h2>{es ? '¿Dónde invertiría' : 'Where would I invest'} <span>{es ? 'para crecer?' : 'to grow?'}</span></h2>
          <p>{es
            ? 'Con GEO vemos qué marcas recomienda la IA y en qué fuentes se apoya. Cruzamos esas respuestas con tus datos de negocio. Así elegimos qué cambiar primero y cómo medir si funcionó.'
            : 'GEO shows us which brands AI recommends and the sources it relies on. We compare those answers with your business data to decide what to change first and how to measure the result.'}</p>
        </div>
        <div className="decisions">
          {EXAMPLES.map((example, i) => {
            const [service, signal, work, measure] = example[lang];
            const active = selected === i;
            return (
              <div className="decision" key={service}>
                <h3>
                  <button aria-expanded={active} aria-controls={'service-' + i}
                    onClick={e => {
                      select(i);
                      const item = e.currentTarget;
                      requestAnimationFrame(() => {
                        if (item.getBoundingClientRect().top < 0) item.scrollIntoView({ block: 'start' });
                      });
                    }}>
                    {service} <Arrow />
                  </button>
                </h3>
                <div className="decision__body" id={'service-' + i} hidden={!active}>
                  <p className="decision__scenario">{signal}</p>
                  <p>{work}</p>
                  <p>{measure}</p>
                  <div className="decision__team">
                    {example.teams.map(key => (
                      <button className="text-link" key={key} onClick={() => showVertical(key)}
                        aria-controls={'unbound-' + key}>
                        {VERTICALS.find(v => v.key === key)?.brand} <Arrow direction="down" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ecosystem">
        <div className="frame">
          <div className="growth__intro">
            <h2>{es ? 'Cómo lo hacemos' : 'How we do it'} <span>{es ? 'en Unbound.' : 'at Unbound.'}</span></h2>
            <div>
              <p>{es
                ? 'En Unbound construimos cuatro productos y tenemos dos agencias. Con Unbound trabajamos en tecnología de frontera. Con Growth Partners acompañamos a negocios establecidos.'
                : 'We’ve built four products and run two agencies. Unbound works with frontier technology companies. Growth Partners works with established businesses.'}</p>
              <a className="text-link" href={'https://unboundhq.io/' + (es ? 'es' : '')}>
                {es ? 'Conoce Unbound HQ' : 'Visit Unbound HQ'} <Arrow direction="up" />
              </a>
            </div>
          </div>
          {VERTICALS.map(vertical => {
            const { key, brand, href, subverticals } = vertical;
            const info = INFRASTRUCTURE[key];
            return (
              <details className="vertical" id={'unbound-' + key} key={key}>
                <summary>
                  <h3>{brand}</h3>
                  <span>{info[lang]}</span>
                </summary>
                <div className="vertical__content">
                  <ul className="vertical__scope">
                    {subverticals.map(item => (
                      <li key={item.en}>
                        {item.path
                          ? <a href={href[lang] + '/' + item.path}>{item[lang]}</a>
                          : item[lang]}
                      </li>
                    ))}
                  </ul>
                  {vertical.kind === 'SERVICE' && (
                    <div className="vertical__families">
                      {AGENCY_SERVICES[vertical.key].map(family => (
                        <div key={family.slug}>
                          <h4><a href={family.href[lang]}>{family.name[lang]} <Arrow direction="up" /></a></h4>
                          <ul>
                            {family.subServices.map(sub => (
                              <li key={sub.slug}>{vertical.key === 'frontier'
                                ? <a href={sub.href[lang]}>{sub.name[lang]}</a>
                                : sub.name[lang]}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                  {key === 'geo'
                    ? <Link className="text-link" to={localePath('/geo', lang) + query}>
                        {es ? 'Ver planes de Unbound GEO' : 'See Unbound GEO plans'} <Arrow />
                      </Link>
                    : <a className="text-link" href={href[lang]}>
                        {es ? 'Conoce' : 'Explore'} {brand} <Arrow direction="up" />
                      </a>}
                </div>
              </details>
            );
          })}
        </div>
      </section>
      <section className="frame spread about-teaser">
        <div>
          <h2>{es ? 'Soy Daniel Forero.' : 'I’m Daniel Forero.'}</h2>
          <Link className="text-link" to={localePath('/about', lang) + query}>
            {es ? 'Más sobre mí' : 'More about me'} <Arrow />
          </Link>
        </div>
        <div>
          <p>{es
            ? 'Colombiano, papá, esposo e hincha de Independiente Santa Fe. Trabajo con fundadores para poner en palabras lo que hace que alguien los elija.'
            : 'Colombian, a dad, a husband and an Independiente Santa Fe fan. I help founders put into words why a customer would choose them.'}</p>
          <p>{es
            ? 'He participado en rondas de inversión y he ayudado a otras empresas a levantar más de US$600 millones en total. También soy mentor en Outlier Ventures y socio minoritario de '
            : 'I’ve taken part in funding rounds and helped other companies raise over US$600 million in total. I also mentor founders at Outlier Ventures and hold a minority stake in '}
            <a href="https://mostaza.co">Mostaza</a>.</p>
        </div>
      </section>
    </>
  );
}
