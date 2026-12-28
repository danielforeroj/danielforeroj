// Public page: Daniel's social profiles, his site and his projects, for any bio.
// WhatsApp and Telegram stay out on purpose. They are only on the private page
// the conference QR opens (lib/contact/page.js), which is never imported here.
import React from 'react';
import { Link } from 'react-router-dom';
import { Arrow } from '../components/Artwork';
import { PortraitStage } from '../components/PortraitStage';
import { attribution, pushEvent } from '../lib/ai/context';
import { localePath, useLang, useLinkLocation } from '../lib/i18n';
import Seo from '../lib/SeoHead';
import { entryQuery, outgoingR } from '../lib/social';

const PROFILES = [
  ['Instagram', 'https://www.instagram.com/danielforeroj/'],
  ['TikTok', 'https://www.tiktok.com/@danielforeroj'],
  ['YouTube', 'https://www.youtube.com/@danielforeroj'],
  ['LinkedIn', 'https://www.linkedin.com/in/danielforeroj/'],
  ['X', 'https://x.com/danielforeroj'],
  ['Threads', 'https://www.threads.com/@danielforeroj'],
];

const COPY = {
  en: {
    title: 'Daniel Forero | Social profiles and website',
    description: 'Daniel Forero on Instagram, TikTok, YouTube, LinkedIn, X and Threads, plus his website and projects.',
    role: 'Co-founder of Unbound', profiles: 'Social profiles', projects: 'Website and projects',
    site: 'Website', geo: 'AI visibility plans', hq: 'Four products, two agencies',
  },
  es: {
    title: 'Daniel Forero | Redes sociales y sitio web',
    description: 'Daniel Forero en Instagram, TikTok, YouTube, LinkedIn, X y Threads, además de su sitio web y sus proyectos.',
    role: 'Cofundador de Unbound', profiles: 'Redes sociales', projects: 'Sitio web y proyectos',
    site: 'Sitio web', geo: 'Posicionamiento en IA', hq: 'Cuatro productos, dos agencias',
  },
} as const;

const LinksPage: React.FC = () => {
  const lang = useLang();
  const { tracking: search, hydrated } = useLinkLocation();
  const t = COPY[lang];
  const r = outgoingR(search);
  // Same query the header gives its own links: the campaign, and r=links without one.
  const query = entryQuery(search, 'lead');
  React.useEffect(() => {
    if (!hydrated) return;
    // Keep where the visitor came from before they move on to the site.
    attribution();
    pushEvent({ event: 'links_view', lang, r });
  }, [lang, r, hydrated, search]);
  const track = (entry: string) => pushEvent({ event: 'links_click', entry, r, lang });

  return (
    <>
      <Seo title={t.title} description={t.description} path={localePath('/links', lang)} noIndex />
      <section className="hero hero--links">
        <div className="frame hero__inner">
          <PortraitStage />
          <div className="hero__copy">
            <h1>Daniel Forero</h1>
            <p className="hero__body">{t.role}</p>
            <ul className="profiles" aria-label={t.profiles}>
              {PROFILES.map(([name, url]) => (
                <li key={name}>
                  <a href={url} target="_blank" rel="me noopener noreferrer" onClick={() => track(name.toLowerCase())}>
                    {name} <Arrow direction="up" />
                  </a>
                </li>
              ))}
            </ul>
            <ul className="projects" aria-label={t.projects}>
              <li>
                <Link className="action" to={localePath('/', lang) + query} onClick={() => track('website')}>
                  <span>danielforeroj.com</span> <small>{t.site}</small> <Arrow />
                </Link>
              </li>
              <li>
                <Link className="action action--dark" to={localePath('/geo', lang) + query} onClick={() => track('geo')}>
                  <span>Unbound GEO</span> <small>{t.geo}</small> <Arrow />
                </Link>
              </li>
              <li>
                <a className="action action--dark" href={'https://unboundhq.io/' + (lang === 'es' ? 'es' : '')}
                  target="_blank" rel="noopener noreferrer" onClick={() => track('unboundhq')}>
                  <span>Unbound HQ</span> <small>{t.hq}</small> <Arrow direction="up" />
                </a>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </>
  );
};

export default LinksPage;
