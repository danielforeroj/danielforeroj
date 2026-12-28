// @ts-check
// Server only: never import this folder from the site's own code, or the page
// it guards would end up in the public bundle.
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import { HONEYPOT, contactPage, lockedPage, unavailablePage } from './page.js';

const PATH = '/conferences-contact';
const COOKIE = '__Secure-dfj_contact';
export const ACCESS_SECONDS = 72 * 60 * 60;

const WINDOW_MS = 15 * 60 * 1000;
const MAX_ATTEMPTS = 10;
const MAX_BODY = 2048;
/** A password post sooner than this after its form was rendered is dropped as a bot. */
export const MIN_FILL_MS = 3000;

/** @typedef {Record<string, string | undefined>} Env */

/** Compare digests, so neither the content nor the length shows in the timing.
 * @param {string} a @param {string} b */
function same(a, b) {
  const digest = (/** @type {string} */ value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(digest(a), digest(b));
}

/** @param {string} secret @param {string} expires */
const sign = (secret, expires) =>
  createHmac('sha256', secret).update(`conferences-contact:v1:${expires}`).digest('base64url');

/** @param {string} secret @param {number} now */
export function issueToken(secret, now) {
  const expires = String(now + ACCESS_SECONDS * 1000);
  return `v1.${expires}.${sign(secret, expires)}`;
}

/** The expiry in milliseconds of a token we signed, or null. It may be in the past.
 * @param {string} token @param {string} secret */
function readToken(token, secret) {
  const match = /^v1\.(\d{13})\.([\w-]{43})$/.exec(token);
  return match && same(match[2], sign(secret, match[1])) ? Number(match[1]) : null;
}

// The password form carries the time it was rendered, signed with the cookie secret
// under its own label, so the server measures the fill time without trusting the
// browser, and a form stamp can never pass for an access cookie. No JavaScript needed.
/** @param {string} secret @param {string} rendered */
const signStamp = (secret, rendered) =>
  createHmac('sha256', secret).update(`conferences-contact:form:v1:${rendered}`).digest('base64url');

/** @param {string} secret @param {number} now */
export function issueFormStamp(secret, now) {
  const rendered = String(now);
  return `v1.${rendered}.${signStamp(secret, rendered)}`;
}

/** Why a password post looks automated, or null. The reason is logged: no personal data.
 * @param {URLSearchParams} form @param {string} secret @param {number} now */
function botReason(form, secret, now) {
  if (form.get(HONEYPOT)) return 'honeypot filled';
  const match = /^v1\.(\d{13})\.([\w-]{43})$/.exec(form.get('ts') ?? '');
  if (!match || !same(match[2], signStamp(secret, match[1]))) return 'render stamp missing or invalid';
  if (now - Number(match[1]) < MIN_FILL_MS) return `sent under ${MIN_FILL_MS} ms after render`;
  return null;
}

/** Everything the page needs, or null. A weak secret counts as a missing one.
 * @param {Env} env */
function readConfig(env) {
  const need = { CONTACT_COOKIE_SECRET: 32, CONTACT_QR_KEY: 16, CONTACT_PASSWORD: 8 };
  const bad = Object.entries(need).filter(([name, min]) => (env[name] ?? '').trim().length < min);
  if (bad.length) {
    // Names only, never the values.
    console.error('[conferences-contact] missing or too short: ' + bad.map(([name]) => name).join(', '));
    return null;
  }
  const phone = (env.CONTACT_WHATSAPP_NUMBER ?? '').replace(/[\s()+.-]/g, '');
  return {
    secret: /** @type {string} */ (env.CONTACT_COOKIE_SECRET).trim(),
    key: /** @type {string} */ (env.CONTACT_QR_KEY).trim(),
    password: /** @type {string} */ (env.CONTACT_PASSWORD).trim(),
    whatsapp: /^[1-9]\d{7,14}$/.test(phone) ? phone : null,
  };
}

/** English unless the browser ranks Spanish above it.
 * @param {string | null} header @returns {'en' | 'es'} */
export function pickLang(header) {
  const best = { en: 0, es: 0 };
  for (const part of (header ?? '').toLowerCase().split(',')) {
    const [tag, ...params] = part.trim().split(';');
    const lang = tag.split('-')[0];
    if (lang !== 'en' && lang !== 'es') continue;
    const q = params.map(p => /^\s*q=([\d.]+)\s*$/.exec(p)?.[1]).find(Boolean);
    best[lang] = Math.max(best[lang], q ? Number(q) || 0 : 1);
  }
  return best.es > best.en ? 'es' : 'en';
}

/** @param {{ env?: Env, now?: () => number, wait?: (ms: number) => Promise<unknown> }} [options] */
export function createHandler({
  env = process.env,
  now = Date.now,
  wait = ms => new Promise(resolve => setTimeout(resolve, ms)),
} = {}) {
  // Per running instance only. Vercel may run several, and each starts empty.
  /** @type {Map<string, { count: number, resetAt: number }>} */
  const attempts = new Map();

  /** Counts this attempt. False once the address has used up its window.
   * @param {string} ip */
  function mayTry(ip) {
    const time = now();
    if (attempts.size > 5000) {
      for (const [key, entry] of attempts) if (entry.resetAt <= time) attempts.delete(key);
    }
    const entry = attempts.get(ip);
    if (!entry || entry.resetAt <= time) {
      attempts.set(ip, { count: 1, resetAt: time + WINDOW_MS });
      return true;
    }
    entry.count += 1;
    return entry.count <= MAX_ATTEMPTS;
  }

  /** @param {Request} request */
  return async function handle(request) {
    const nonce = randomBytes(16).toString('base64');
    const headers = new Headers({
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': `default-src 'none'; img-src 'self'; font-src 'self'; script-src 'self'; style-src 'nonce-${nonce}'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'`,
      Vary: 'Accept-Language, Cookie',
    });
    /** @param {number} status @param {string} html */
    const page = (status, html) => {
      headers.set('Content-Type', 'text/html; charset=utf-8');
      return new Response(request.method === 'HEAD' ? null : html, { status, headers });
    };
    const toCleanUrl = () => {
      headers.set('Location', PATH);
      return new Response(null, { status: 303, headers });
    };
    const lang = pickLang(request.headers.get('accept-language'));

    if (!['GET', 'HEAD', 'POST'].includes(request.method)) {
      headers.set('Allow', 'GET, HEAD, POST');
      return new Response(null, { status: 405, headers });
    }
    const config = readConfig(env);
    if (!config) return page(503, unavailablePage({ lang, nonce }));

    /** @param {'wrong' | 'key' | 'expired' | 'throttled' | null} notice */
    const locked = notice => lockedPage({ lang, nonce, notice, stamp: issueFormStamp(config.secret, now()) });
    const unlock = () => {
      headers.append('Set-Cookie', `${COOKIE}=${issueToken(config.secret, now())}; Path=${PATH}; Max-Age=${ACCESS_SECONDS}; HttpOnly; Secure; SameSite=Lax`);
      return toCleanUrl();
    };

    if (request.method === 'POST') {
      // Vercel overwrites x-forwarded-for, so a client cannot choose its own.
      const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'unknown';
      if (!mayTry(ip)) {
        headers.set('Retry-After', String(WINDOW_MS / 1000));
        return page(429, locked('throttled'));
      }
      const tooBig = Number(request.headers.get('content-length') ?? 0) > MAX_BODY;
      const body = tooBig ? '' : await request.text();
      const form = new URLSearchParams(body);
      // A bot gets the answer the right password gets, minus the cookie: it learns
      // nothing, and the password is never compared. An oversized body stays a wrong one.
      const reason = tooBig ? null : botReason(form, config.secret, now());
      if (reason) {
        console.warn(`[conferences-contact] dropped a password post: ${reason}`);
        return toCleanUrl();
      }
      const typed = (form.get('password') ?? '').trim();
      if (same(typed, config.password)) {
        attempts.delete(ip);
        return unlock();
      }
      await wait(1000);
      return page(401, locked('wrong'));
    }

    const key = new URL(request.url).searchParams.get('k');
    if (key !== null && same(key, config.key)) return unlock();

    const cookie = (request.headers.get('cookie') ?? '').split(';')
      .map(part => part.trim()).find(part => part.startsWith(`${COOKIE}=`));
    const expires = cookie ? readToken(cookie.slice(COOKIE.length + 1), config.secret) : null;
    // A valid visit never sets a cookie: reading the page does not extend the 72 hours.
    if (expires !== null && expires > now()) {
      if (key !== null) return toCleanUrl();
      const hoursLeft = Math.ceil((expires - now()) / 3_600_000);
      return page(200, contactPage({ lang, nonce, hoursLeft, whatsapp: config.whatsapp }));
    }
    const notice = key !== null ? 'key' : expires !== null ? 'expired' : null;
    return page(401, locked(notice));
  };
}
