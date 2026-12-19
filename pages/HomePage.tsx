import React from 'react';
import { Link } from 'react-router-dom';
import { posts } from '../data/mockData';
import { PROFILES } from '../data/profile';
import { SITE_DESCRIPTION } from '../data/siteConfig';
import { HOME_TITLE } from '../data/entity';
import { buildPersonJsonLd, buildWebSiteJsonLd, postCopy } from '../lib/seo';
import { formatDate, localePath, useLang, useLinkLocation, useUi } from '../lib/i18n';
import { entryQuery } from '../lib/social';
import { geoScanUrl } from '../data/geo';
import { Arrow } from '../components/Artwork';
import { PortraitStage } from '../components/PortraitStage';
import Seo from '../lib/SeoHead';
import { ClientGallery } from '../components/ClientGallery';
import { GrowthServices } from '../components/GrowthServices';

const HomePage: React.FC = () => {
  const lang = useLang();
  const { home, nav } = useUi();
  const { search } = useLinkLocation();
  const query = entryQuery(search, 'home');
  const es = lang === 'es';
  const profile = PROFILES[lang];
  const latest = posts.slice(0, 3);

  return (
    <>
      <Seo title={HOME_TITLE[lang]} description={SITE_DESCRIPTION[lang]} path={localePath('/', lang)}
        jsonLd={[buildPersonJsonLd(lang), buildWebSiteJsonLd(lang)]} />
      <section className="hero hero--home">
        <div className="frame hero__inner">
          <PortraitStage />
          <div className="hero__copy">
            <h1>{profile.lead} <span>{profile.leadAccent}</span></h1>
            <p className="hero__body">{profile.sub}</p>
            <div className="intro__actions">
              <a className="action" href={geoScanUrl(search, false)}>{es ? 'Analizar mi marca gratis' : 'Scan my brand for free'} <Arrow direction="up" /></a>
              <Link className="text-link" to={localePath('/', lang) + query + '#services'}>{es ? 'Ver servicios' : 'Explore services'} <Arrow direction="down" /></Link>
            </div>
          </div>
        </div>
      </section>
      <ClientGallery />
      <GrowthServices />

      {latest.length > 0 && (
        <section className="frame spread">
          <div>
            <h2>{home.writingTitle}</h2>
            <Link className="text-link" to={localePath('/blog', lang)}>{home.allWriting} <Arrow /></Link>
          </div>
          <div className="directory">
            {latest.map((post) => (
              <Link key={post.slug} className="directory__row" to={localePath(`/post/${post.slug}`, lang)}>
                <div>
                  <h3>{postCopy(post, lang).title}</h3>
                  <time dateTime={post.date}>{formatDate(post.date, lang)}</time>
                </div>
                <Arrow direction="up" />
              </Link>
            ))}
          </div>
        </section>
      )}
      <section className="frame spread" id="tools">
        <h2>{home.toolsTitle}</h2>
        <div className="directory">
          <a className="directory__row" href={geoScanUrl(search, false)}>
            <h3>{es ? 'Escaneo de tu marca en IA' : 'Scan your brand in AI answers'}</h3><Arrow direction="up" />
          </a>
          <Link className="directory__row" to={localePath('/kit', lang) + entryQuery(search, 'kits')}>
            <h3>{es ? 'Kits de mis videos' : 'Kits from my videos'}</h3><Arrow />
          </Link>
          <Link className="directory__row" to={localePath('/ai', lang) + query}>
            <h3>{es ? 'Guía para usar IA en tu empresa' : 'A guide to using AI at work'}</h3><Arrow />
          </Link>
        </div>
      </section>
      <section className="frame closing">
        <h2>{home.contact}</h2>
        <div className="intro__actions">
          <Link className="action" to={localePath('/work-w-me', lang) + query}>{nav.work} <Arrow direction="up" /></Link>
          <a href={`mailto:${profile.email}`} className="text-link">{home.email} <Arrow direction="up" /></a>
        </div>
      </section>
    </>
  );
};

export default HomePage;
