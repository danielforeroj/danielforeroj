import React from 'react';
import { isBioLanding } from '../lib/social';
import { PROFILE } from '../data/profile';
import { basePath, useLinkLocation } from '../lib/i18n';

const Footer: React.FC = () => {
  const { pathname, tracking: search } = useLinkLocation();
  const path = basePath(pathname);
  const quiet = path === '/crecer' || isBioLanding(path, search);
  return (
    <footer className="site-footer">
      <div className="frame footer-row">
        <p>© Daniel Forero</p>
        {!quiet && (
          <ul>
            {PROFILE.socials.map((s) => (
              <li key={s.name}><a href={s.url} target="_blank" rel="me noopener noreferrer">{s.name}</a></li>
            ))}
          </ul>
        )}
        <a href={`mailto:${PROFILE.email}`}>{PROFILE.email}</a>
      </div>
    </footer>
  );
};

export default Footer;
