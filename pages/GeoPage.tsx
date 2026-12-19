import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Arrow, Engines } from '../components/Artwork';
import { ClientGallery } from '../components/ClientGallery';
import { BuyerEvidence, ClinicProof, GeoDemo, GeoQuestions } from '../components/GeoStory';
import { PortraitStage } from '../components/PortraitStage';
import { DFY, DIY, GEO_COPY, OFFER_END, geoDestination, geoScanUrl, monthlyPrice } from '../data/geo';
import { attribution, pushEvent } from '../lib/ai/context';
import { basePath, localePath, LOCALE, useLang, useLinkLocation } from '../lib/i18n';
import Seo from '../lib/SeoHead';
import { entryQuery, isBioLanding, outgoingR } from '../lib/social';

// Never bake a time-limited discount into a static page indefinitely.
function useOfferClock() {
  const [time, setTime] = React.useState(Infinity);
  React.useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const update = () => {
      clearTimeout(timer);
      const now = Date.now();
      setTime(now);
      if (now < OFFER_END) timer = setTimeout(update, Math.min(OFFER_END - now, 2_147_483_647));
    };
    update();
    window.addEventListener('pageshow', update);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pageshow', update);
    };
  }, []);
  return time;
}

const GeoPage: React.FC = () => {
  const lang = useLang();
  const { pathname, search: query, tracking: search, hash, hydrated } = useLinkLocation();
  const navigate = useNavigate();
  const mode = hash === '#dfy' ? 'dfy' : 'diy';
  const path = basePath(pathname);
  const bio = isBioLanding(path, search);
  const es = lang === 'es';
  const t = GEO_COPY[lang];
  const scan = geoScanUrl(search, bio);
  const time = useOfferClock();
  const r = outgoingR(search);
  React.useEffect(() => {
    if (bio && hydrated) {
      // Capture the entry before a visitor follows an internal link to a form.
      attribution();
      pushEvent({ event: 'links_view', lang, r });
    }
  }, [bio, lang, r, hydrated, search]);

  function track(entry: string) {
    if (bio) pushEvent({ event: 'links_click', entry, r, lang });
  }
  function selectMode(next: 'diy' | 'dfy') {
    track(next);
    // Commit the hash in the radio's change event so its checked state never flashes back.
    navigate({ search: query, hash: '#' + next }, { replace: true, flushSync: true });
  }
  function priceLabel(price: number) {
    return 'US$' + price.toLocaleString(LOCALE[lang]);
  }
  function row(plan: typeof DIY[number] | typeof DFY[number]) {
    const diy = 'questions' in plan;
    const price = monthlyPrice(plan, time);
    return (
      <li key={plan.id} className="rate">
        <div className="rate__scope">
          <h3>{plan.name}</h3>
          <p>{diy ? <>{plan.questions} {plan.custom ? t.custom : t.catalog} <span className="rate__rivals">{plan.rivals} {t.rivals}</span></> : t[plan.id]}</p>
        </div>
        <div className="rate__price">
          <strong>{priceLabel(price)}</strong>{t.month}
          {price < plan.price && <small>{t.then}<br />{priceLabel(plan.price)}{t.month}</small>}
        </div>
        <a className="action" data-plan={plan.id} onClick={() => track(plan.id)}
          href={geoDestination(plan, lang, search, bio, time)}>
          {diy ? t.choose + ' ' + plan.name : t.book}<Arrow direction="up" />
        </a>
      </li>
    );
  }

  return (
    <>
      <Seo title={t.title} description={t.description} path={localePath(path, lang)} noIndex={path === '/links'} />
      <section className="hero hero--geo">
        <div className="frame hero__inner">
          <PortraitStage />
          <div className="hero__copy">
            <h1>{t.heading} <span>{t.accent}</span></h1>
            <p className="hero__body">{t.description}</p>
            <div className="plan-links">
              <a className="action" href={'#' + mode} onClick={() => track(mode)}>
                <span>{es ? 'Ver planes' : 'See plans'}<small>{t.from} {priceLabel(mode === 'diy' ? DIY[0].price : DFY[0].price)}{t.month}</small></span>
                <Arrow direction="down" />
              </a>
              <a className="text-link" href={scan} onClick={() => track('scan')}>
                {es ? 'Escaneo gratis' : 'Free scan'} <Arrow direction="up" />
              </a>
            </div>
            <Engines />
          </div>
        </div>
      </section>
      <ClientGallery />
      <ClinicProof scan={scan} onScan={() => track('scan')} />
      <GeoDemo />
      <BuyerEvidence />
      <section className="frame plans" aria-label={es ? 'Planes de Unbound GEO' : 'Unbound GEO plans'}>
        <div className="plan-switch" role="radiogroup" aria-label={es ? 'Quién hace el trabajo' : 'Who does the work'}>
          {(['diy', 'dfy'] as const).map(id => (
            <label key={id}>
              <input type="radio" name="geo-mode" id={id} value={id} checked={mode === id}
                aria-controls={'pricing-' + id} onChange={() => selectMode(id)} />
              <span>{id === 'diy' ? t.compare : t.delegate} <b>{id.toUpperCase()}</b></span>
            </label>
          ))}
        </div>
        <div className="pricing" id="pricing-diy" hidden={mode !== 'diy'}>
          <div className="pricing__intro">
            <h2>{t.diy}</h2>
            <p>{t.diyBody}</p>
            <p className="pricing__coverage">{t.coverage}</p>
          </div>
          <div>
            <ul>{DIY.map(row)}</ul>
            {time < OFFER_END && <p className="pricing__terms">Growth &amp; Scale · {t.deal}</p>}
          </div>
        </div>
        <div className="pricing" id="pricing-dfy" hidden={mode !== 'dfy'}>
          <div className="pricing__intro">
            <h2>{t.dfy}</h2>
            <p>{t.dfyBody}</p>
            <div className="host"><img src="/daniel-forero.jpg" alt="" width="60" height="60" loading="lazy" /><p>{t.call}</p></div>
          </div>
          <ul>{DFY.map(row)}</ul>
        </div>
      </section>
      <GeoQuestions query={entryQuery(search, bio ? 'lead' : 'home')} />
      <section className="frame geo-book">
        <div>
          <h2>{es ? 'Revisemos tu marca juntos.' : 'Let’s look at your brand together.'}</h2>
          <p>{es
            ? 'Soy Daniel Forero, cofundador de Unbound. Si quieres delegar la ejecución, elige un espacio en mi calendario y trae el nombre de un competidor que suelan recomendar en tu lugar.'
            : 'I’m Daniel Forero, co-founder of Unbound. If you want our team to handle the work, pick a time on my calendar and bring the name of a competitor people often recommend instead.'}</p>
        </div>
        <div className="intro__actions">
          <a className="action" href="#diy" onClick={() => track('diy')}>{es ? 'Ver planes DIY' : 'See DIY plans'} <Arrow direction="up" /></a>
          <a className="action action--dark" href={geoDestination(DFY[0], lang, search, bio, time)}
            onClick={() => track('managed')}>{t.book} <Arrow direction="up" /></a>
        </div>
      </section>
      <div className="frame geo-extras">
        <a className="text-link" href={scan} onClick={() => track('scan')}>
          {t.scan} <Arrow direction="up" />
        </a>
        <Link className="text-link" to={localePath('/kit', lang) + entryQuery(search, 'kits')} onClick={() => track('kits')}>
          {t.resources} <Arrow />
        </Link>
      </div>
    </>
  );
};

export default GeoPage;
