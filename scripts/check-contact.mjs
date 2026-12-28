// Runs the real /conferences-contact function behind a local copy of the
// routing in vercel.json, over the built dist/. Run `npm run build` first.
//
//   npm run check:contact                      the access tests and a search of dist/ for leaks
//   npm run check:contact -- --shots <folder>  also screenshots of every state
//   npm run check:contact -- --serve           leave a server up, values from CONTACT_* or the test ones
//
// The values below are test values. The real ones live in Vercel only.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';
import { mkdir, readdir, readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ACCESS_SECONDS, MIN_FILL_MS, createHandler, pickLang } from '../lib/contact/handler.js';
import { HONEYPOT } from '../lib/contact/page.js';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const PATH = '/conferences-contact';
const COOKIE = '__Secure-dfj_contact';
const HOUR = 3_600_000;
const TEST = {
  CONTACT_COOKIE_SECRET: 'local-test-secret-0123456789-abcdefghij',
  CONTACT_QR_KEY: 'local-test-qr-key-4821',
  CONTACT_PASSWORD: 'local-test-password',
  CONTACT_WHATSAPP_NUMBER: '+1 (000) 555-0100',
};
const PHONE = '10005550100';
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };

const { rewrites } = JSON.parse(await readFile(new URL('../vercel.json', import.meta.url), 'utf8'));
const target = rewrites.find(rule => rule.source === PATH)?.destination;
assert.equal(target, '/api/conferences-contact', 'vercel.json sends the page to the function');
const entry = await import(`..${target}.js`);
assert.equal(typeof entry.default.fetch, 'function', 'the function file exports a fetch handler');

async function serve(handler, port = 0) {
  const server = createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://localhost:${server.address().port}`);
      if (url.pathname === PATH) {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const response = await handler(new Request(url, {
          method: req.method, headers: req.headers, body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
        }));
        res.writeHead(response.status, Object.fromEntries(response.headers));
        return res.end(Buffer.from(await response.arrayBuffer()));
      }
      const file = join(dist, url.pathname === '/' ? 'index.html' : url.pathname);
      if (!file.startsWith(dist)) throw new Error('outside dist');
      const data = await readFile(file);
      res.writeHead(200, { 'Content-Type': TYPES[extname(file)] ?? 'application/octet-stream' }).end(data);
    } catch {
      res.writeHead(404).end();
    }
  });
  await new Promise(resolve => server.listen(port, 'localhost', resolve));
  return { url: `http://localhost:${server.address().port}`, close: () => { server.closeAllConnections(); server.close(); } };
}

if (process.argv.includes('--serve')) {
  const own = Object.fromEntries(Object.entries(process.env).filter(([name]) => name.startsWith('CONTACT_')));
  const { url } = await serve(createHandler({ env: { ...TEST, ...own } }), 4180);
  console.log(`${url}${PATH}`);
} else {
  await check();
}

async function check() {
  let clock = Date.now();
  let waited = 0;
  const options = { now: () => clock, wait: async ms => { waited += ms; } };
  const { url, close } = await serve(createHandler({ env: TEST, ...options }));
  const get = (query = '', headers = {}) => fetch(url + PATH + query, { headers, redirect: 'manual' });
  const stampOf = html => /<input type="hidden" name="ts" value="([^"]+)">/.exec(html)?.[1];
  // As a browser does: render the form, take `after` ms to fill it, post every field.
  // `fields` overrides or (with undefined) removes one.
  const post = async (password, ip = '203.0.113.1', fields = {}, after = MIN_FILL_MS) => {
    const ts = stampOf(await (await get()).text());
    assert(ts, 'the password form carries its render stamp');
    clock += after;
    const all = Object.entries({ password, [HONEYPOT]: '', ts, ...fields }).filter(([, value]) => value !== undefined);
    return fetch(url + PATH, {
      method: 'POST', redirect: 'manual', headers: { 'x-forwarded-for': ip }, body: new URLSearchParams(all),
    });
  };
  const cookieOf = response => response.headers.get('set-cookie')?.split(';')[0];
  const PRIVATE = [PHONE, 'wa.me', 't.me/', 'linkedin.com', 'instagram.com', 'x.com/', 'tiktok.com', 'youtube.com', 'threads.com', TEST.CONTACT_QR_KEY, TEST.CONTACT_PASSWORD, TEST.CONTACT_COOKIE_SECRET];

  async function locked(response, status = 401) {
    assert.equal(response.status, status);
    assert.equal(response.headers.get('set-cookie'), null);
    guarded(response);
    const html = await response.text();
    for (const value of PRIVATE) assert(!html.includes(value), `locked page shows ${value}`);
    assert(!/<a\s/.test(html), 'locked page has a link');
    return html;
  }
  function guarded(response) {
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    assert.match(response.headers.get('x-robots-tag'), /noindex/);
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  }
  function unlocked(response) {
    assert.equal(response.status, 303);
    assert.equal(response.headers.get('location'), PATH, 'redirects to the clean URL');
    guarded(response);
    const set = response.headers.get('set-cookie');
    for (const part of [`Path=${PATH}`, `Max-Age=${ACCESS_SECONDS}`, 'HttpOnly', 'Secure', 'SameSite=Lax']) assert(set.includes(part), part);
    assert(!/domain/i.test(set), 'host-only');
    return cookieOf(response);
  }

  const tests = {
    async 'no key: password form, no links'() {
      const html = await locked(await get());
      assert.match(html, /<meta name="robots" content="noindex/);
      assert.match(html, /<form method="post"/);
    },
    async 'wrong key: password form, key not echoed'() {
      const html = await locked(await get('?k=%3Cscript%3Ewrong'));
      assert.match(html, /not valid any more/);
      assert(!html.includes('wrong</') && !html.includes('<script>wrong'));
      await locked(await get('?k='));
      await locked(await get(`?k=${TEST.CONTACT_QR_KEY}x`));
    },
    async 'right key: 72 h cookie, clean URL, then the page'() {
      const response = await get(`?k=${TEST.CONTACT_QR_KEY}`);
      const cookie = unlocked(response);
      assert(!(await response.text()).includes(TEST.CONTACT_QR_KEY));
      const page = await get('', { cookie });
      assert.equal(page.status, 200);
      guarded(page);
      const html = await page.text();
      const order = [`https://wa.me/${PHONE}`, 'https://t.me/danielforeroj', 'href="https://danielforeroj.com/"', 'https://www.linkedin.com/in/danielforeroj/', 'https://www.instagram.com/danielforeroj/', 'https://x.com/danielforeroj', 'https://www.tiktok.com/@danielforeroj', 'https://www.youtube.com/@danielforeroj', 'https://www.threads.com/@danielforeroj'].map(link => html.indexOf(link));
      assert(order.every((at, i) => at > (order[i - 1] ?? 0)), `links missing or out of order: ${order}`);
      for (const value of [TEST.CONTACT_QR_KEY, TEST.CONTACT_PASSWORD, TEST.CONTACT_COOKIE_SECRET]) assert(!html.includes(value));
    },
    async 'tampered or forged cookie: password form'() {
      const cookie = cookieOf(await get(`?k=${TEST.CONTACT_QR_KEY}`));
      const [name, token] = cookie.split('=');
      const [version, expires, signature] = token.split('.');
      const forged = createHmac('sha256', 'another-secret').update(`conferences-contact:v1:${expires}`).digest('base64url');
      const flipped = (signature[0] === 'A' ? 'B' : 'A') + signature.slice(1);
      for (const bad of [`${version}.${Number(expires) + HOUR}.${signature}`, `${version}.${expires}.${flipped}`, `${version}.${expires}.${forged}`, `${version}.${expires}`, 'x']) {
        await locked(await get('', { cookie: `${name}=${bad}` }));
      }
    },
    async 'past 72 h: closed on the server, and a visit does not extend it'() {
      const start = clock;
      const cookie = cookieOf(await get(`?k=${TEST.CONTACT_QR_KEY}`));
      for (const hours of [1, 40, 71.99]) {
        clock = start + hours * HOUR;
        const page = await get('', { cookie });
        assert.equal(page.status, 200);
        assert.equal(page.headers.get('set-cookie'), null, 'a visit sets no cookie');
      }
      clock = start + 72 * HOUR;
      assert.match(await locked(await get('', { cookie })), /72 hours are over/);
      unlocked(await get(`?k=${TEST.CONTACT_QR_KEY}`, { cookie }));
      clock = start;
    },
    async 'wrong key with a valid cookie: clean URL, same cookie'() {
      const cookie = cookieOf(await get(`?k=${TEST.CONTACT_QR_KEY}`));
      const response = await get('?k=old', { cookie });
      assert.equal(response.status, 303);
      assert.equal(response.headers.get('set-cookie'), null);
    },
    async 'password: wrong refused after 1 s, right opens for 72 h'() {
      waited = 0;
      assert.match(await locked(await post('nope')), /password is not right/);
      assert.equal(waited, 1000);
      await locked(await post(''));
      await locked(await post('x'.repeat(5000)));
      const cookie = unlocked(await post(` ${TEST.CONTACT_PASSWORD} `));
      assert.equal((await get('', { cookie })).status, 200);
    },
    async 'eleventh guess from one address is refused for 15 minutes, the QR still works'() {
      const ip = '203.0.113.9';
      for (let i = 0; i < 10; i++) await locked(await post('guess', ip));
      await locked(await post(TEST.CONTACT_PASSWORD, ip), 429);
      unlocked(await get(`?k=${TEST.CONTACT_QR_KEY}`, { 'x-forwarded-for': ip }));
      unlocked(await post(TEST.CONTACT_PASSWORD, '203.0.113.10'));
      clock += 15 * 60 * 1000;
      unlocked(await post(TEST.CONTACT_PASSWORD, ip));
    },
    async 'bots: honeypot, under 3 s, missing or forged stamp get the success redirect, no cookie, one log line'() {
      const html = await locked(await get());
      const field = new RegExp(`<div class="hp" aria-hidden="true"><input name="${HONEYPOT}" type="text" tabindex="-1" autocomplete="off" aria-hidden="true"></div>`);
      assert.match(html, field, 'off-screen honeypot');
      assert(html.indexOf('id="password"') < html.indexOf(`name="${HONEYPOT}"`), 'the password is the first field');
      assert.match(html, /\.hp\{position:absolute;left:-10000px/);
      const old = String(clock - 60_000);
      const forged = `v1.${old}.${createHmac('sha256', 'another-secret').update(`conferences-contact:form:v1:${old}`).digest('base64url')}`;
      const cookieShaped = cookieOf(await get(`?k=${TEST.CONTACT_QR_KEY}`)).split('=')[1];
      const bots = [
        [{ [HONEYPOT]: 'x' }, MIN_FILL_MS, /honeypot/],
        [{ [HONEYPOT]: 'https://spam.example' }, 60_000, /honeypot/],
        [{}, MIN_FILL_MS - 1, /under 3000 ms/],
        [{}, 0, /under 3000 ms/],
        [{ ts: undefined }, MIN_FILL_MS, /stamp missing or invalid/],
        [{ ts: 'x' }, MIN_FILL_MS, /stamp missing or invalid/],
        [{ ts: forged }, MIN_FILL_MS, /stamp missing or invalid/],
        [{ ts: cookieShaped }, MIN_FILL_MS, /stamp missing or invalid/],
      ];
      const warn = console.warn;
      const lines = [];
      console.warn = (...parts) => lines.push(parts.join(' '));
      try {
        for (const [fields, after, reason] of bots) {
          const response = await post(TEST.CONTACT_PASSWORD, '203.0.113.20', fields, after);
          assert.equal(response.status, 303, `status for ${reason}`);
          assert.equal(response.headers.get('location'), PATH);
          assert.equal(response.headers.get('set-cookie'), null, `no cookie for ${reason}`);
          guarded(response);
          assert.match(lines.at(-1) ?? '', reason);
        }
        assert.equal(lines.length, bots.length, 'one line per dropped post');
        for (const line of lines) {
          assert.match(line, /^\[conferences-contact\] dropped a password post: /);
          for (const value of [TEST.CONTACT_PASSWORD, '203.0.113', 'spam.example', TEST.CONTACT_COOKIE_SECRET]) assert(!line.includes(value), `log shows ${value}`);
        }
        // Exactly 3 s, the honeypot left empty: a person, as before.
        unlocked(await post(TEST.CONTACT_PASSWORD, '203.0.113.21'));
        assert.match(await locked(await post('nope', '203.0.113.21', {}, 60 * HOUR)), /password is not right/);
        assert.equal(lines.length, bots.length, 'a person is never logged');
      } finally {
        console.warn = warn;
      }
    },
    async 'missing or weak settings: closed for everyone'() {
      const error = console.error;
      console.error = () => {};
      try {
        for (const name of ['CONTACT_COOKIE_SECRET', 'CONTACT_QR_KEY', 'CONTACT_PASSWORD']) {
          for (const value of [undefined, '', 'short']) {
            const handler = createHandler({ env: { ...TEST, [name]: value }, ...options });
            const cookie = cookieOf(await get(`?k=${TEST.CONTACT_QR_KEY}`));
            for (const query of ['', '?k=', `?k=${TEST.CONTACT_QR_KEY}`]) {
              const response = await handler(new Request(`http://localhost${PATH}${query}`, { headers: { cookie } }));
              const html = await locked(response, 503);
              assert(!html.includes('<form'));
            }
          }
        }
      } finally {
        console.error = error;
      }
    },
    async 'no WhatsApp number: button hidden, the rest stays'() {
      for (const value of [undefined, '', 'pending', '123']) {
        const handler = createHandler({ env: { ...TEST, CONTACT_WHATSAPP_NUMBER: value }, ...options });
        const cookie = cookieOf(await get(`?k=${TEST.CONTACT_QR_KEY}`));
        const html = await (await handler(new Request(`http://localhost${PATH}`, { headers: { cookie } }))).text();
        assert(!/whatsapp|wa\.me/i.test(html));
        assert(html.includes('https://t.me/danielforeroj'));
      }
    },
    async 'languages, methods and typography'() {
      assert.deepEqual(['es-CO,es;q=0.9,en;q=0.8', 'en-US,en;q=0.9,es;q=0.8', 'fr,es;q=0.5', 'fr', null, 'es;q=0'].map(pickLang), ['es', 'en', 'es', 'en', 'en', 'en']);
      const cookie = cookieOf(await get(`?k=${TEST.CONTACT_QR_KEY}`));
      for (const language of ['en', 'es']) {
        for (const headers of [{ cookie }, {}]) {
          const html = await (await get('', { ...headers, 'accept-language': language })).text();
          assert(html.includes(`<html lang="${language}">`));
          assert(!/[–—]/.test(html), 'dash in the copy');
        }
      }
      assert.equal((await fetch(url + PATH, { method: 'DELETE' })).status, 405);
      assert.equal(await (await fetch(url + PATH, { method: 'HEAD' })).text(), '');
    },
    async 'nothing private in dist/'() {
      const files = await readdir(dist, { recursive: true, withFileTypes: true });
      for (const file of files.filter(f => f.isFile())) {
        const text = await readFile(join(file.parentPath, file.name), 'latin1');
        for (const value of [...Object.values(TEST), PHONE, 'wa.me/', 'conferences-contact', 'CONTACT_COOKIE_SECRET', COOKIE]) {
          assert(!text.includes(value), `${file.name} contains ${value}`);
        }
      }
    },
  };

  try {
    for (const [name, run] of Object.entries(tests)) {
      await run();
      console.log(`ok  ${name}`);
    }
    const at = process.argv.indexOf('--shots');
    if (at > 0) await shots(url, process.argv[at + 1], ms => { clock += ms; });
  } finally {
    close();
  }
}

// `advance` moves the handler's test clock, so a post counts as filled in by a person.
async function shots(url, folder, advance) {
  const { chromium } = await import('playwright');
  await mkdir(folder, { recursive: true });
  const browser = await chromium.launch();
  try {
    for (const [width, height] of [[390, 844], [360, 640], [768, 1024], [1440, 900]]) {
      const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: width < 700 ? 2 : 1, hasTouch: width < 900 });
      const page = await context.newPage();
      const problems = [];
      page.on('console', message => { if (message.type() === 'error' && !/401/.test(message.text())) problems.push(message.text()); });
      page.on('pageerror', error => problems.push(error.message));
      const shoot = async name => {
        await page.waitForTimeout(1200);
        const layout = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth > innerWidth,
          height: document.documentElement.scrollHeight,
          live: !!document.querySelector('.is-live'),
          fonts: [...document.fonts].filter(f => f.status === 'loaded').length,
          small: [...document.querySelectorAll('a,button,input')].filter(e => { const r = e.getBoundingClientRect(); return r.height < 44 || r.width < 44; }).map(e => e.textContent),
          lastButton: Math.round(document.querySelector('.action:last-of-type')?.getBoundingClientRect().bottom),
        }));
        console.log(name, `${width}x${height}`, JSON.stringify(layout));
        await page.screenshot({ path: join(folder, `${name}-${width}x${height}.png`) });
        if (layout.height > height) await page.screenshot({ path: join(folder, `${name}-${width}x${height}-full.png`), fullPage: true });
      };
      await page.goto(url + PATH);
      await shoot('password');
      await page.goto(`${url}${PATH}?k=${TEST.CONTACT_QR_KEY}`);
      assert.equal(page.url(), url + PATH, 'the browser lands on the clean URL');
      assert.equal(await page.evaluate(() => document.cookie), '', 'scripts cannot read the cookie');
      await shoot('unlocked');
      assert.deepEqual(problems, []);
      await context.close();
    }
    // Without JavaScript, in Spanish: a wrong password, then the right one.
    const context = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, javaScriptEnabled: false, locale: 'es-CO' });
    const page = await context.newPage();
    await page.goto(url + PATH);
    await page.fill('input', 'nope');
    advance(MIN_FILL_MS);
    await page.click('button');
    await page.waitForSelector('.notice');
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(folder, 'password-wrong-es-nojs-390x844.png') });
    await page.fill('input', TEST.CONTACT_PASSWORD);
    advance(MIN_FILL_MS);
    await page.press('input', 'Enter');
    await page.waitForSelector('.social');
    await page.waitForTimeout(500);
    await page.screenshot({ path: join(folder, 'unlocked-es-nojs-390x844.png') });
    console.log('ok  works without JavaScript, in Spanish');
  } finally {
    await browser.close();
  }
}
