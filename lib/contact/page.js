// @ts-check
// Server only (see handler.js). The HTML of /conferences-contact: the contact
// page, the password form and the "not available" screen share one shell.
//
// The portrait, nebula and filaments are the ones on the home page
// (components/PortraitStage.tsx, landing.css). This page is not part of the
// React bundle, so it carries its own small stylesheet; its images, fonts and
// script are made by scripts/contact-assets.mjs.

/** @typedef {'en' | 'es'} Lang */
/** @typedef {{ lang: Lang, nonce: string }} Base */

const COPY = {
  en: {
    alt: 'Daniel Forero, co-founder of Unbound',
    role: 'Co-founder of Unbound',
    work: 'Work',
    personal: 'Personal',
    site: 'Website',
    social: 'Social profiles',
    open: (/** @type {number} */ h) => `Open on this device for ${h} more ${h === 1 ? 'hour' : 'hours'}`,
    lockedTitle: 'Contact',
    locked: 'Scan my QR code, or enter the password I gave you.',
    password: 'Password',
    submit: 'Open',
    hint: 'It stays open on this device for 72 hours.',
    unavailable: 'This page is not available right now. Please try again later.',
    notice: {
      wrong: 'That password is not right. Try again.',
      key: 'That QR link is not valid any more. Enter the password instead.',
      expired: 'Your 72 hours are over. Scan the code again or enter the password.',
      throttled: 'Too many attempts. Wait 15 minutes or scan the QR code.',
    },
  },
  es: {
    alt: 'Daniel Forero, cofundador de Unbound',
    role: 'Cofundador de Unbound',
    work: 'Trabajo',
    personal: 'Personal',
    site: 'Sitio web',
    social: 'Redes sociales',
    open: (/** @type {number} */ h) => `Abierta en este dispositivo por ${h} ${h === 1 ? 'hora' : 'horas'} más`,
    lockedTitle: 'Contacto',
    locked: 'Escanea mi código QR o escribe la contraseña que te di.',
    password: 'Contraseña',
    submit: 'Abrir',
    hint: 'Queda abierta en este dispositivo por 72 horas.',
    unavailable: 'Esta página no está disponible en este momento. Inténtalo más tarde.',
    notice: {
      wrong: 'Esa contraseña no es correcta. Inténtalo de nuevo.',
      key: 'Ese enlace del QR ya no es válido. Escribe la contraseña.',
      expired: 'Tus 72 horas terminaron. Escanea el código otra vez o escribe la contraseña.',
      throttled: 'Demasiados intentos. Espera 15 minutos o escanea el código QR.',
    },
  },
};

/** The off-screen field people never see. The same name as the site's own forms (components/LeadFields.tsx). */
export const HONEYPOT = 'company_fax';

const TELEGRAM = 'https://t.me/danielforeroj';
const SOCIALS = [
  ['LinkedIn', 'https://www.linkedin.com/in/danielforeroj/'],
  ['Instagram', 'https://www.instagram.com/danielforeroj/'],
  ['X', 'https://x.com/danielforeroj'],
  ['TikTok', 'https://www.tiktok.com/@danielforeroj'],
  ['YouTube', 'https://www.youtube.com/@danielforeroj'],
  ['Threads', 'https://www.threads.com/@danielforeroj'],
];

const ARROW = '<svg class="arrow" width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const MARK = '<svg class="mark" width="41" height="24" viewBox="0 0 68 40" aria-hidden="true"><path fill="#89f6df" d="M9 4h20l8 8-5 16-10 8H0l7-22h9l-4 14h7.5l5-4L28 14l-2-2H6.5zM42 4h26l-2.5 8H48l-1.8 5.5H61l-2.4 7.7H44L40.5 36H32z"/></svg>';

// The same silhouette and strands as components/PortraitStage.tsx.
const OUTLINE = 'M18 900Q13 841 26 788 36 737 55 696L81 640Q87 617 104 606 139 583 171 571L196 571 259 562 306 545Q332 545 345 526L346 488Q329 469 319 421 294 410 292 373 289 344 303 329L316 336 311 268Q310 221 347 183 371 159 406 143 438 129 471 137 532 151 568 208 595 251 579 325 600 312 602 372 603 408 577 420 569 459 552 481L550 528 565 533 594 562 627 563 662 580 725 581 735 596Q777 605 785 627 808 676 823 774 830 852 804 900Z';
const round = (/** @type {number} */ n) => Number(n.toFixed(1));
const strands = Array.from({ length: 29 }, (_, i) => {
  const f = i / 28;
  const y = 18 + 130 * f;
  return `M-40 ${round(y)}C95 ${round(220 - y * .7)} 170 ${round(44 + Math.sin(f * Math.PI) * 43)} 327 ${round(94 + f * 19)}S525 ${round(215 - y * 1.4)} 690 ${round(y - 48)}`;
});

const stage = (/** @type {string} */ alt) => `<div class="stage">
<div class="nebula"><img class="still" src="/contact/nebula.webp" width="752" height="602" alt=""><canvas width="960" height="768" aria-hidden="true"></canvas></div>
<svg class="defs" width="0" height="0" aria-hidden="true"><clipPath id="outline" clipPathUnits="objectBoundingBox"><path transform="scale(.00111111)" d="${OUTLINE}"/></clipPath></svg>
<div class="subject"><img src="/contact/portrait.webp" width="640" height="640" alt="${alt}" fetchpriority="high"></div>
<svg class="filaments" viewBox="0 0 640 200" fill="none" aria-hidden="true"><defs><linearGradient id="silk"><stop stop-color="#ff2840" stop-opacity="0"/><stop offset=".18" stop-color="#ff5359" stop-opacity=".64"/><stop offset=".46" stop-color="#ffe0da" stop-opacity=".22"/><stop offset=".8" stop-color="#57ffdd" stop-opacity=".83"/><stop offset="1" stop-color="#53f4de" stop-opacity="0"/></linearGradient><path id="threads" stroke="url(#silk)" stroke-width=".72" d="${strands.join('')}"/></defs><use class="tide" href="#threads"/><use class="undertow" href="#threads" opacity=".46"/><g class="glints" stroke="#bafff6" stroke-linecap="round"><path d="${strands[7]}" stroke-dasharray="1 178 2 293" stroke-width="2.2"/><path d="${strands[19]}" stroke-dasharray="1 95 2 376" stroke-width="1.6"/></g></svg>
</div>`;

const CSS = `
@font-face{font-family:'Space Grotesk';src:url(/contact/space-grotesk.woff2) format('woff2');font-weight:300 700;font-display:swap}
@font-face{font-family:'DM Sans';src:url(/contact/dm-sans.woff2) format('woff2');font-weight:100 1000;font-display:swap}
:root{color-scheme:only dark;--paper:#06090e;--text:#f1f4f8;--accent:#89f6df;--muted:#b3bfcc;--line:#28313c;--edge:#6b7d90;background:var(--paper)}
*,::before,::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body,h1,p,ul{margin:0;padding:0}
body{color:var(--text);background:var(--paper);font:400 16px/1.45 'DM Sans',Arial,sans-serif;-webkit-font-smoothing:antialiased}
ul{list-style:none}
a{color:inherit;text-decoration:none;touch-action:manipulation}
svg,img,canvas{display:block}
:focus-visible{outline:3px solid var(--accent);outline-offset:3px}

.hero{position:relative;isolation:isolate;overflow:clip;min-height:100vh;min-height:100svh;display:flex;flex-direction:column;padding:0 max(21px,env(safe-area-inset-right)) max(18px,env(safe-area-inset-bottom)) max(21px,env(safe-area-inset-left))}
.mark{position:absolute;z-index:2;top:20px;left:21px}
.content{width:100%;max-width:440px;margin-inline:auto;position:relative;z-index:1}

.stage{--portrait:clamp(196px,min(68vw,35vh),330px);position:relative;flex:none;width:var(--portrait);aspect-ratio:1;margin:14px auto 0;isolation:isolate;pointer-events:none;user-select:none}
.stage::after{content:'';position:absolute;inset:76% -60% 0;background:linear-gradient(transparent,var(--paper) 99%)}
.nebula{position:absolute;z-index:-1;width:160%;height:128%;bottom:0;left:-30%;background:radial-gradient(ellipse at 33% 48%,#fa102120,transparent 29%),radial-gradient(ellipse at 65% 47%,#00f5ca1c,transparent 31%);-webkit-mask-image:radial-gradient(closest-side at 50% 51%,#000 65%,transparent);mask-image:radial-gradient(closest-side at 50% 51%,#000 65%,transparent)}
.nebula>*{position:absolute;inset:0;width:100%;height:100%}
.still{mix-blend-mode:screen}
.nebula canvas{opacity:0}
.is-live .nebula canvas{opacity:1}
.is-live .still{opacity:0}
.defs{position:absolute}
.subject{position:absolute;width:106%;bottom:-6%;left:-2%;filter:drop-shadow(-1px 0 2px #ff4b4366) drop-shadow(4px 0 14px #064754ce);-webkit-mask-image:linear-gradient(#000 76%,#000c 83%,transparent 94%);mask-image:linear-gradient(#000 76%,#000c 83%,transparent 94%)}
.subject img{width:100%;height:auto;clip-path:url(#outline);filter:grayscale(.88) brightness(1.22) contrast(1.04)}
.subject::after{content:'';position:absolute;inset:0;clip-path:url(#outline);background:linear-gradient(98deg,#ff293f83,transparent 29% 54%,#30b79c20 69%,#54e5d580 95%);mix-blend-mode:screen}
.filaments{position:absolute;bottom:-4%;width:156%;left:-28%;opacity:.85;overflow:visible;mix-blend-mode:screen;-webkit-mask-image:linear-gradient(90deg,transparent,#000 23% 78%,transparent);mask-image:linear-gradient(90deg,transparent,#000 23% 78%,transparent)}
.tide,.undertow{transform-origin:center}
.undertow{transform:scaleY(-.7) rotate(8deg)}
.glints{filter:drop-shadow(0 0 3px #89f6df)}

h1{font:600 clamp(46px,15.7vw,78px)/1 'Space Grotesk','DM Sans',Arial,sans-serif;letter-spacing:-.06em;white-space:nowrap;margin-top:6px}
.role{color:var(--muted);font-size:17px;letter-spacing:-.018em;margin-top:8px}
.direct{display:grid;gap:10px;margin-top:20px}
.action{display:flex;align-items:center;gap:10px;min-height:58px;padding:12px 18px;border-radius:4px;background:var(--accent);color:var(--paper);font:650 18px/1.2 'DM Sans',Arial,sans-serif;letter-spacing:-.025em;border:1px solid var(--accent)}
.action small{font-size:14px;font-weight:500;letter-spacing:-.01em;margin-left:auto}
.action .arrow{color:inherit}
.action--dark{background:#06090eb3;border-color:var(--edge);color:var(--text)}
.action--dark small{color:var(--muted)}
.arrow{flex:none;rotate:-45deg}
.social{display:grid;grid-template-columns:1fr 1fr;margin-top:20px;border-top:1px solid var(--line)}
.social li{border-bottom:1px solid var(--line)}
.social li:nth-child(odd){border-right:1px solid var(--line)}
.social li:nth-child(odd) a{padding-right:18px}
.social li:nth-child(even) a{padding-left:18px}
.social a{display:flex;align-items:center;justify-content:space-between;min-height:54px;font-weight:550;letter-spacing:-.02em}
.social .arrow{color:var(--muted);width:17px}
.foot{margin-top:16px;color:var(--muted);font-size:14px}

.lead{color:var(--muted);font-size:17px;letter-spacing:-.018em;margin-top:10px;max-width:24em;text-wrap:balance}
form{margin-top:22px}
label{display:block;font-weight:600;font-size:15px;margin-bottom:8px}
.field{display:flex;gap:10px}
input{flex:1;min-width:0;min-height:56px;padding:0 16px;border-radius:4px;border:1px solid var(--edge);background:#0b111a;color:var(--text);font:400 17px 'DM Sans',Arial,sans-serif}
input[aria-invalid]{border-color:#ff8f9b}
button{cursor:pointer;-webkit-appearance:none;appearance:none}
.notice{color:#ff8f9b;font-size:15px;margin-top:18px}
.notice+form{margin-top:14px}
.hint{color:var(--muted);font-size:14px;margin-top:12px}
.hp{position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden}

@media (hover:hover){.action:hover{background:#bdfff0}.action--dark:hover{background:#141e29;border-color:var(--accent)}.social a:hover,.social a:hover .arrow{color:var(--accent)}}
@media (prefers-reduced-motion:no-preference){
.nebula>*{transition:opacity .6s}
.tide{animation:tide 6s ease-in-out infinite alternate}
.undertow{animation:undertow 7s ease-in-out infinite alternate}
.glints{animation:glints 11s linear infinite}
.is-away *{animation-play-state:paused}
}
@keyframes tide{from{transform:rotate(-6deg) scaleY(.8)}to{transform:rotate(6deg) scaleY(1.2)}}
@keyframes glints{to{stroke-dashoffset:-1422}}
@keyframes undertow{from{transform:rotate(8deg) scaleY(-.8)}to{transform:rotate(-10deg) scaleY(-1.1)}}

@media (min-width:600px) and (max-width:1039px){.hero{justify-content:center}.stage{--portrait:min(54vw,42vh);margin-top:0}.content{max-width:500px}h1{font-size:88px}}
@media (min-width:1040px){
.hero{--gutter:max(40px,6.25vw,50vw - 620px);flex-direction:row-reverse;align-items:center;justify-content:space-between;gap:50px;padding:40px var(--gutter)}
.mark{top:36px;left:var(--gutter);width:48px;height:auto}
.stage{--portrait:min(40vw,68vh,600px);margin:0 0 -40px;align-self:flex-end}
.content{margin:0;max-width:430px;flex:none}
h1{font-size:76px}
}
`;

/** @param {string} value */
const escape = value => value.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

/** @param {Base & { title: string, content: string }} options */
const shell = ({ lang, nonce, title, content }) => `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title}</title>
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="referrer" content="no-referrer">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#06090e">
<link rel="icon" href="/mark.svg" type="image/svg+xml">
<link rel="preload" href="/contact/space-grotesk.woff2" as="font" type="font/woff2" crossorigin>
<style nonce="${nonce}">${CSS}</style>
<script type="module" src="/contact/nebula.js"></script>
</head>
<body>
<main class="hero">
${MARK}
${stage(COPY[lang].alt)}
<div class="content">
${content}
</div>
</main>
</body>
</html>
`;

/** @param {string} name @param {string} url @param {string} inner @param {string} [className] */
const link = (name, url, inner, className) =>
  `<a${className ? ` class="${className}"` : ''} href="${escape(url)}" rel="noopener noreferrer">${name}${inner}${ARROW}</a>`;

/** @param {Base & { hoursLeft: number, whatsapp: string | null }} options */
export function contactPage({ lang, nonce, hoursLeft, whatsapp }) {
  const t = COPY[lang];
  return shell({ lang, nonce, title: 'Daniel Forero', content: `<h1>Daniel Forero</h1>
<p class="role">${t.role}</p>
<div class="direct">
${whatsapp ? link('WhatsApp', `https://wa.me/${whatsapp}`, `<small>${t.work}</small>`, 'action') : ''}
${link('Telegram', TELEGRAM, `<small>${t.personal}</small>`, 'action action--dark')}
${link('danielforeroj.com', `https://danielforeroj.com/${lang === 'es' ? 'es' : ''}`, `<small>${t.site}</small>`, 'action action--dark')}
</div>
<ul class="social" aria-label="${t.social}">
${SOCIALS.map(([name, url]) => `<li>${link(name, url, '')}</li>`).join('\n')}
</ul>
<p class="foot">${t.open(hoursLeft)}</p>` });
}

/** `stamp` is the signed render time (handler.js issueFormStamp), posted back as `ts`.
 * @param {Base & { notice: 'wrong' | 'key' | 'expired' | 'throttled' | null, stamp: string }} options */
export function lockedPage({ lang, nonce, notice, stamp }) {
  const t = COPY[lang];
  const invalid = notice === 'wrong' ? ' aria-invalid="true"' : '';
  return shell({ lang, nonce, title: `${t.lockedTitle} | Daniel Forero`, content: `<h1>Daniel Forero</h1>
<p class="lead">${t.locked}</p>
${notice ? `<p class="notice" id="notice" role="alert">${t.notice[notice]}</p>` : ''}
<form method="post" action="/conferences-contact">
<label for="password">${t.password}</label>
<div class="field"><input id="password" name="password" type="password" required maxlength="200" autocomplete="off" autocapitalize="none" spellcheck="false" enterkeyhint="go" aria-describedby="${notice ? 'notice ' : ''}hint"${invalid}><button class="action" type="submit">${t.submit}</button></div>
<div class="hp" aria-hidden="true"><input name="${HONEYPOT}" type="text" tabindex="-1" autocomplete="off" aria-hidden="true"></div>
<input type="hidden" name="ts" value="${escape(stamp)}">
<p class="hint" id="hint">${t.hint}</p>
</form>` });
}

/** @param {Base} options */
export function unavailablePage({ lang, nonce }) {
  const t = COPY[lang];
  return shell({ lang, nonce, title: 'Daniel Forero', content: `<h1>Daniel Forero</h1>
<p class="lead">${t.unavailable}</p>` });
}
