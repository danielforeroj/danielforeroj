import openai from '@lobehub/icons-static-svg/icons/openai.svg';
import gemini from '@lobehub/icons-static-svg/icons/gemini.svg';
import claude from '@lobehub/icons-static-svg/icons/claude.svg';
import perplexity from '@lobehub/icons-static-svg/icons/perplexity.svg';

export function Arrow({ direction = 'right' }: { direction?: 'right' | 'up' | 'down' | 'back' }) {
  return (
    <svg className={`arrow arrow--${direction}`} width="21" height="21" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const engines = [[openai, 'ChatGPT'], [gemini, 'Gemini'], [perplexity, 'Perplexity'], [claude, 'Claude']];
export function Engines() {
  return <ul className="engines">{engines.map(([src, name]) => (
    <li key={name}><img src={src} width="23" height="23" alt="" />{name}</li>
  ))}</ul>;
}
