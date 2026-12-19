import { Link } from 'react-router-dom';
import { pushEvent } from '../lib/ai/context';
import { localePath, useLang, useLinkLocation, useUi } from '../lib/i18n';
import { Arrow } from './Artwork';
import { PortraitStage } from './PortraitStage';

export function Plan({ lines, heading: Heading = 'h3' }: { lines: string[]; heading?: 'h2' | 'h3' }) {
  const { labels } = useUi().grow;
  return (
    <ol className="plan">
      {lines.map((line, i) => (
        <li key={labels[i]}><Heading>{labels[i]}</Heading><p>{line}</p></li>
      ))}
    </ol>
  );
}

// Keep the original diagnostic available to anyone with an existing /crecer link.
export function DiagnosticLanding({ origin }: { origin: 'grow' }) {
  const lang = useLang();
  const { search } = useLinkLocation();
  const { grow } = useUi();
  const r = new URLSearchParams(search).get('r') || 'grow';
  return (
    <section className="hero hero--home">
      <div className="frame hero__inner">
        <PortraitStage />
        <div className="hero__copy">
          <h1>{grow.introTitle} <span>{grow.accent}</span></h1>
          <p className="hero__body">{grow.introBody}</p>
          <div className="intro__actions">
            <Link className="action" to={localePath('/crecer', lang) + search + '#start'}
              onClick={() => pushEvent({ event: 'diagnostic_start', origin, placement: 'hero', lang, r })}>
              {grow.start} <Arrow />
            </Link>
            <small className="aif-meta">{grow.detail}</small>
          </div>
        </div>
      </div>
    </section>
  );
}
