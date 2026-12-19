import React, { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { SECTIONS } from "../data/siteConfig";
import { Arrow } from './Artwork';
import { entryQuery, isBioLanding } from '../lib/social';
import { altHref, basePath, localePath, otherLang, useLang, useLinkLocation, useUi } from "../lib/i18n";

// Built from the same SECTIONS flags the router reads, so the nav can never
// advertise a section that has no route behind it. Paths are unprefixed here
// and localized at render time, so /blog becomes /es/blog on a Spanish page.
const LINKS = [
  { to: "/#services", key: "services" as const },
  { to: "/geo", key: "geo" as const },
  { to: "/about", key: "about" as const },
  { to: "/#tools", key: "resources" as const },
  ...(SECTIONS.blog ? [{ to: "/blog", key: "writing" as const }] : []),
  ...(SECTIONS.research ? [{ to: "/research", key: "research" as const }] : []),
  ...(SECTIONS.downloads ? [{ to: "/leads", key: "downloads" as const }] : []),
  // Virtual Coffee stays available by direct link only.
];

/**
 * EN / ES. Each is a link to this same page in that language, so it works
 * without JavaScript and a crawler can follow it. The query string rides along,
 * which keeps an /ai?r=ig attribution intact when a visitor switches.
 */
export const LangSwitch: React.FC<{ className?: string }> = ({ className = "lang-switch" }) => {
  const { pathname, search, hash } = useLinkLocation();
  const lang = useLang();
  const t = useUi();
  const other = otherLang(lang);
  const to = altHref(pathname, search, hash);

  return (
    <nav className={className} aria-label={t.langSwitchLabel}>
      {(["en", "es"] as const).map((l) =>
        l === lang ? (
          <span key={l} className="lang-switch__item lang-switch__item--active" aria-current="true" lang={l}>
            {l.toUpperCase()}
          </span>
        ) : (
          <Link
            key={l}
            to={to}
            className="lang-switch__item"
            hrefLang={l}
            lang={other}
            title={t.langSwitchTo}
            aria-label={t.langSwitchTo}
          >
            {l.toUpperCase()}
          </Link>
        ),
      )}
    </nav>
  );
};

const Header: React.FC = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const lang = useLang();
  const t = useUi();
  const { pathname, tracking: search, hash } = useLinkLocation();
  const path = basePath(pathname);
  const bio = isBioLanding(path, search);
  const minimal = bio || path === '/crecer';
  const query = entryQuery(search, bio ? 'lead' : 'home');
  const home = localePath('/', lang);
  const links = LINKS.map((l) => ({
    label: t.nav[l.key],
    to: l.to.startsWith('/#') ? home + query + l.to.slice(1) : localePath(l.to, lang) + query,
    active: l.to.startsWith('/#') ? path === '/' && hash === l.to.slice(1)
      : (path === l.to && !hash) || (l.key === 'writing' && path.startsWith('/post/')),
  }));
  const button = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => { setIsMenuOpen(false); }, [pathname, hash, search]);

  const navigation = (mobile: boolean) => (
    <nav aria-label={t.primaryNav} id={mobile ? 'mobile-menu' : undefined} className={mobile ? 'mobile-nav' : 'site-nav'}>
      {links.map((link) => (
        <Link key={link.to} to={link.to} className="nav-link" aria-current={link.active ? 'page' : undefined}
          onClick={() => setIsMenuOpen(false)}>
          {link.label}
        </Link>
      ))}
      {mobile && <Link className="nav-link" to={localePath('/work-w-me', lang) + query} onClick={() => setIsMenuOpen(false)}>
        {t.nav.work} ↗
      </Link>}
    </nav>
  );

  return (
    <header className="site-header" onKeyDown={(e) => {
      if (e.key === 'Escape' && isMenuOpen) {
        setIsMenuOpen(false);
        button.current?.focus();
      }
    }}>
      <div className="frame site-header__inner">
        <NavLink to={home + query} end className="brand-mark" onClick={() => setIsMenuOpen(false)} aria-label={t.homeAria}>
          <img src="/mark.svg" width="46" height="28" alt="" />
          Daniel Forero
        </NavLink>
        {!minimal && navigation(false)}
        <div className="site-header__end">
          <LangSwitch />
          {!minimal && (
            <>
              <Link className="action action--dark header-work" to={localePath('/work-w-me', lang) + query}>
                {t.nav.work} <Arrow direction="up" />
              </Link>
              <button ref={button} type="button" className="menu-button" onClick={() => setIsMenuOpen(!isMenuOpen)}
                aria-label={isMenuOpen ? t.close : t.openMenu} aria-expanded={isMenuOpen} aria-controls="mobile-menu">
                <span /><span />
              </button>
            </>
          )}
        </div>
      </div>
      {!minimal && isMenuOpen && navigation(true)}
    </header>
  );
};

export default Header;
