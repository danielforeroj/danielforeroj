// Run after npm run build. The browser cannot send a real lead or analytics.
import assert from 'node:assert/strict';
import { withPreview } from './local-browser.mjs';

await withPreview(async context => {
  const page = await context.newPage();
  const errors = [];
  const scripts = new Set();
  page.on('request', request => {
    if (request.resourceType() === 'script') scripts.add(new URL(request.url()).pathname);
  });
  page.on('pageerror', error => errors.push(error.message));
  page.setDefaultTimeout(5000);
  const events = type => page.evaluate(name => window.dataLayer.filter(e => e.event === name), type);
  const nextQuestion = key => page.locator('#dx-q-' + key).waitFor();
  const choice = i => page.locator('.aif-option').nth(i);
  const advance = () => page.locator('.diagnostic .aif-btn').click();

  let payload;
  let status;
  let proofs = 0;
  await page.route('https://unboundoperators.app/api/contact', route => {
    // The form proof (lib/formProof.ts), asked once when the contact step shows.
    if (route.request().method() === 'GET') {
      proofs += 1;
      return route.fulfill({ json: { t: 'test-proof' } });
    }
    payload = route.request().postDataJSON();
    return route.fulfill({ status, json: { ok: status === 200 } });
  });

  // Pin the browser clock to cover the active launch window regardless of test date.
  await page.clock.setFixedTime(new Date('2026-12-19T12:00:00Z'));
  for (const [entry, target, lang, net] of [
    ['/geo', '/crecer', 'es', 'ig'],
    ['/en/geo', '/en/grow', 'en', 'tk'],
  ]) {
    const es = lang === 'es';
    const r = net + '-bio';
    const source = es ? 'instagram' : 'tiktok';
    const tags = { source, medium: 'social', campaign: 'daniel_geo', content: 'profile' };
    const query = '?r=' + net;
    const forwarded = '?r=' + r + '&utm_source=' + source + '&utm_medium=social&utm_campaign=daniel_geo&utm_content=profile';
    const destination = target + forwarded + '#start';
    await page.setViewportSize({ width: es ? 390 : 1280, height: 844 });
    if (!es) await page.addInitScript(() => {
      Object.defineProperty(window, 'sessionStorage', { get() { throw new Error('Storage is blocked'); } });
    });
    await page.goto(entry + query);
    await page.waitForFunction(() => window.dataLayer.some(e => e.event === 'links_view'));
    assert.deepEqual((await events('links_view')).map(e => e.r), [r]);
    const view = (await events('links_view'))[0];
    const scanUrl = new URL(await page.locator('.hero a[href*="/intro"]').getAttribute('href'));
    assert.equal(scanUrl.hash, '#scan');
    for (const [key, value] of Object.entries(tags)) {
      assert.equal(view['utm_' + key], value);
      assert.equal(scanUrl.searchParams.get('utm_' + key), key === 'content' ? value + '-df-bio-scan' : value);
    }
    assert.equal(await page.locator('form').count(), 0);
    assert.equal([...scripts].some(name => name.startsWith('/assets/mockData-')), false,
      'The article archive should not be downloaded on the social landing');
    assert.equal(await page.locator('.client-gallery ul:first-child img').count(), 17);
    assert.equal(await page.locator('.clinic__dots i').count(), 25);
    for (const [i, shot] of ['quien-nombra', 'paginas', 'tarea'].entries()) {
      const step = page.locator('.geo-demo__steps button').nth(i);
      await step.click();
      assert.equal(await step.getAttribute('aria-pressed'), 'true');
      const original = await page.locator('.geo-demo__view a').getAttribute('href');
      assert.equal(original, '/geo/ui-' + shot + '.webp');
      assert.ok(await page.evaluate(src => {
        const image = new Image();
        image.src = src;
        return image.decode().then(() => image.naturalWidth > 800);
      }, original));
    }
    const question = page.locator('.geo-questions summary').first();
    await question.click();
    assert.ok(await page.locator('.geo-questions details[open] p').isVisible());
    await question.click();
    assert.equal(await page.locator('.client-gallery h2').innerText(),
      es ? 'Algunas marcas a las que he ayudado' : 'Some of the brands I’ve helped');
    assert.deepEqual(await page.locator('.plan-switch input').evaluateAll(els => els.map(el => el.id)), ['diy', 'dfy']);
    for (const colorScheme of ['light', 'dark']) {
      await page.emulateMedia({ colorScheme });
      const colors = await page.evaluate(() => ['html', 'body', '.hero', '.clinic', '.buyer-proof', '.plans'].map(sel =>
        getComputedStyle(document.querySelector(sel)).backgroundColor));
      assert.equal(colors[0], 'rgb(6, 9, 14)');
      assert.ok(colors.every(color => color === colors[0] || color === 'rgba(0, 0, 0, 0)'));
    }
    assert.equal(await page.locator('a.lang-switch__item').getAttribute('href'), (es ? '/en/geo' : '/geo') + query);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'), 'https://danielforeroj.com' + entry);
    assert.equal(await page.locator('.site-nav, .menu-button, .site-footer ul').count(), 0);
    assert.ok((await page.locator('meta[property="og:image"]').getAttribute('content')).endsWith('/geo-' + lang + '.jpg'));
    await page.locator('.plan-links a[href="#diy"]').click();
    await page.waitForURL('**#diy');
    const diy = page.locator('#diy');
    const dfy = page.locator('#dfy');
    await page.waitForFunction(() => document.getElementById('diy').getBoundingClientRect().top < 100);
    assert.ok(await diy.isChecked());
    assert.equal(await page.locator('[data-plan]:visible').count(), 4);
    const top = (await diy.boundingBox()).y;
    await dfy.check();
    await page.waitForURL('**#dfy');
    assert.equal(new URL(page.url()).search, query);
    assert.equal(await page.locator('[data-plan]:visible').count(), 2);
    assert.equal(await page.locator('#pricing-diy').isVisible(), false);
    assert.equal(await page.locator('a.lang-switch__item').getAttribute('href'), (es ? '/en/geo' : '/geo') + query + '#dfy');
    assert.ok(Math.abs((await dfy.boundingBox()).y - top) < 2, 'Switching plans should preserve scroll');
    await dfy.press('ArrowLeft');
    await page.waitForURL('**#diy');
    assert.ok(await diy.isChecked());
    assert.equal(await page.locator('[data-plan]').count(), 6);
    for (const id of ['local', 'starter', 'growth', 'scale', 'managed', 'managed_plus']) {
      if (id === 'managed') await dfy.check();
      const link = page.locator('[data-plan="' + id + '"]');
      const url = new URL(await link.getAttribute('href'));
      if (id.startsWith('managed')) {
        assert.equal(url.origin + url.pathname, 'https://app.theunboundos.com/book/danielforeroj/geo-strategy-call');
      } else {
        assert.equal(url.origin + url.pathname, 'https://unboundgeo.com/buy/' + id);
        assert.equal(url.searchParams.get('lang'), lang);
        assert.equal(url.searchParams.get('offer'), ['growth', 'scale'].includes(id) ? 'founder' : null);
      }
      assert.equal(url.searchParams.get('utm_source'), source);
      assert.equal(url.searchParams.get('utm_medium'), 'social');
      assert.equal(url.searchParams.get('utm_campaign'), tags.campaign);
      assert.equal(url.searchParams.get('utm_content'), 'profile-df-bio-' + id);
      await link.evaluate(a => a.addEventListener('click', e => e.preventDefault(), { once: true }));
      await link.click();
      assert.equal((await events('links_click')).at(-1).entry, id);
    }
    assert.equal((await events('lead_submit')).length, 0);
    assert.ok((await page.locator('.geo-questions .text-link').getAttribute('href')).endsWith(forwarded + '#services'));
    await page.goto(target + forwarded);
    await page.locator('.hero .action').click();
    await nextQuestion('bottleneck');
    assert.ok(page.url().endsWith(destination));
    assert.equal((await events('diagnostic_start'))[0].origin, 'grow');
    await choice(1).click();
    await nextQuestion('tried');
    await advance();
    await page.locator('[role=alert]').waitFor();
    await choice(0).click();
    await choice(1).click();
    assert.equal(await page.locator('.aif-option.is-on').count(), 2);
    await choice(5).click();
    assert.equal(await page.locator('.aif-option.is-on').count(), 1);
    await advance();
    await nextQuestion('role');
    await page.locator('a.lang-switch__item').click();
    await page.waitForURL('**' + (es ? '/en/grow' : '/crecer') + '?r=*');
    await nextQuestion('role');
    await page.locator('a.lang-switch__item').click();
    await page.waitForURL('**' + destination);
    await page.locator('.aif-bar button').click();
    await nextQuestion('tried');
    assert.equal(await choice(5).getAttribute('aria-pressed'), 'true');
    await advance();
    for (const key of ['role', 'team', 'revenue', 'urgency']) {
      await nextQuestion(key);
      await choice(0).click();
    }
    await advance();
    assert.equal(await page.locator('[aria-invalid=true]').count(), 2);
    await page.fill('#dx-name', 'Example');
    await page.fill('#dx-email', 'invalid');
    await advance();
    assert.equal(await page.locator('[aria-invalid=true]').count(), 1);
    await page.fill('#dx-email', 'example@example.org');
    status = 429;
    await advance();
    await page.locator('form [role=alert]').waitFor();
    assert.equal((await events('lead_submit')).length, 0);
    status = 200;
    await advance();
    await page.locator('.diagnostic .plan').waitFor();
    const plan = await page.locator('.plan p').allTextContents();
    assert.equal(plan.length, 3);
    for (const line of plan) assert.ok(payload.message.includes(line));
    assert.ok(payload.message.includes('r: ' + r));
    assert.ok(payload.message.includes('campaign=daniel_geo'));
    assert.deepEqual(payload.utm, tags);
    assert.equal(payload.page, 'https://danielforeroj.com' + target);
    assert.ok(payload.message.includes('bottleneck=conversion'));
    assert.equal(payload.site, 'danielforeroj');
    assert.equal(payload.t, 'test-proof');
    assert.equal(proofs, es ? 1 : 2, 'one proof per visit to the contact step, not per submit');
    assert.deepEqual(await events('lead_submit'), [{ event: 'lead_submit', page: 'crecer', lang, r }]);
    assert.equal((await events('diagnostic_step')).at(-1).step, 'result');
    assert.ok(!JSON.stringify(await events('diagnostic_step')).includes('example@example.org'));
    const book = new URL(await page.locator('.diagnostic .aif-btn').getAttribute('href'));
    assert.equal(book.searchParams.get('utm_content'), 'profile-df-diagnostic');
    assert.equal(book.searchParams.get('utm_source'), source);
    assert.equal(book.searchParams.get('utm_campaign'), tags.campaign);
    await page.locator('[role=status] button').click();
    await nextQuestion('bottleneck');
    assert.equal(await page.locator('.aif-option.is-on').count(), 0);
  }

  for (const [path, width] of [['/es', 390], ['/', 1280]]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto(path + '?r=ig&utm_campaign=launch');
    await page.waitForSelector('.hero .action[href*="utm_campaign=launch"]');
    const free = new URL(await page.locator('.hero .action').getAttribute('href'));
    assert.equal(free.origin + free.pathname + free.hash, 'https://unboundgeo.com/intro#scan');
    assert.equal(free.searchParams.get('utm_source'), 'ig');
    await page.locator('.hero a[href$="#services"]').click();
    await page.waitForURL('**#services');
    // React Router updates the URL before the layout's scroll effect.
    await page.waitForFunction(() => Math.abs(document.getElementById('services').getBoundingClientRect().top) < 32);
    assert.equal(await page.locator('.vertical').count(), 6);
    assert.equal(await page.locator('.vertical__scope li').count(), 54);
    assert.equal(await page.locator('.vertical__families h4 a').count(), 14);
    assert.equal(await page.locator('.vertical__families li').count(), 50);
    const examples = page.locator('.decision h3 button');
    assert.equal(await examples.count(), 6);
    for (const example of await examples.all()) {
      await example.click();
      assert.equal(await page.locator('.decision__body:visible').count(), 1);
      assert.equal(await example.getAttribute('aria-expanded'), 'true');
      const team = page.locator('.decision__body:visible button').first();
      const target = await team.getAttribute('aria-controls');
      await team.click();
      assert.equal(await page.locator('#' + target).evaluate(el => el.open), true);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width);
      await page.locator('#' + target + ' summary').click();
    }
    await page.locator('#unbound-geo summary').click();
    const geoLink = page.locator('#unbound-geo .text-link');
    assert.ok((await geoLink.getAttribute('href')).endsWith('/geo?r=ig&utm_campaign=launch'));
    await geoLink.click();
    await page.locator('#diy').waitFor();
    await page.locator('#dfy').check();
    assert.equal(await page.locator('#pricing-dfy a[data-plan]:visible').count(), 2);
    await page.reload();
    await page.locator('#pricing-dfy').waitFor();
    assert.ok(await page.locator('#dfy').isChecked());
    assert.equal(await page.locator('.eyebrow, .section-kicker, .aif-kicker').count(), 0);
    await page.locator('.geo-questions .text-link').click();
    await page.waitForFunction(() => {
      const section = document.getElementById('services');
      return section && Math.abs(section.getBoundingClientRect().top) < 32;
    });
    await page.locator('a.text-link[href$="/blog"]').click();
    const post = page.locator('a.post-card').first();
    const title = await post.locator('h2').innerText();
    await post.click();
    await page.locator('h1.article-title').waitFor();
    assert.equal(await page.locator('h1').innerText(), title);
  }

  await page.clock.setFixedTime(new Date('2027-01-01T05:00:00Z'));
  await page.goto('/geo?utm_source=instagram&utm_medium=social&utm_campaign=ads&utm_term=one&utm_content=test&email=private');
  await page.waitForFunction(() => document.querySelector('[data-plan="scale"]')?.href.includes('utm_term=one'));
  assert.equal(await page.locator('.pricing__terms').count(), 0);
  for (const [id, amount] of [['growth', '149'], ['scale', '399']]) {
    const link = page.locator('[data-plan="' + id + '"]');
    const url = new URL(await link.getAttribute('href'));
    assert.equal(url.searchParams.has('offer'), false);
    assert.equal(url.searchParams.has('email'), false);
    assert.equal(url.searchParams.get('utm_content'), 'test-df-web-' + id);
    assert.equal(await link.locator('..').locator('strong').textContent(), 'US$' + amount);
  }
  // /links and /en/links: public profiles, the site and the projects. Never WhatsApp or Telegram.
  for (const [path, lang, home, geo] of [['/links', 'es', '/es', '/geo'], ['/en/links', 'en', '/', '/en/geo']]) {
    const source = await (await fetch(new URL(path, page.url()))).text();
    assert.ok(source.includes('class="profiles"'), path + ' is not prerendered');
    const query = '?r=ig&utm_source=instagram&utm_campaign=bio';
    const forwarded = '?r=ig-bio&utm_source=instagram&utm_campaign=bio';
    const open = async () => {
      await page.goto(path + query);
      await page.waitForSelector('.projects a[href*="utm_source=instagram"]');
    };
    await open();
    for (const html of [source, await page.content()]) {
      assert.ok(!/whatsapp|wa\.me|telegram|t\.me\//i.test(html), path + ' shows a private channel');
    }
    assert.equal(await page.locator('html').getAttribute('lang'), lang);
    assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex, nofollow');
    assert.equal(await page.locator('script[type="application/ld+json"]').count(), 0);
    assert.ok((await page.locator('meta[property="og:image"]').getAttribute('content')).endsWith('/profile-' + lang + '.jpg'));
    assert.deepEqual(await page.locator('.profiles a').evaluateAll(els => els.map(a => a.href)), [
      'https://www.instagram.com/danielforeroj/', 'https://www.tiktok.com/@danielforeroj',
      'https://www.youtube.com/@danielforeroj', 'https://www.linkedin.com/in/danielforeroj/',
      'https://x.com/danielforeroj', 'https://www.threads.com/@danielforeroj',
    ]);
    assert.deepEqual(await page.locator('.projects a').evaluateAll(els => els.map(a => a.getAttribute('href'))), [
      home + forwarded, geo + forwarded, 'https://unboundhq.io/' + (lang === 'es' ? 'es' : ''),
    ]);
    const view = (await events('links_view')).at(-1);
    assert.deepEqual([view.r, view.lang, view.utm_source, view.utm_campaign], ['ig-bio', lang, 'instagram', 'bio']);
    assert.equal(await page.locator('a.lang-switch__item').getAttribute('href'), (lang === 'es' ? '/en/links' : '/links') + query);
    // Popups stay closed. React still sees the click.
    await page.evaluate(() => document.addEventListener('click', e => {
      if (e.target.closest('a[target=_blank]')) e.preventDefault();
    }, { capture: true }));
    for (const link of await page.locator('.profiles a, .projects a[target=_blank]').all()) await link.click();
    assert.deepEqual((await events('links_click')).map(e => e.entry),
      ['instagram', 'tiktok', 'youtube', 'linkedin', 'x', 'threads', 'unboundhq']);
    for (const [i, entry, arrived] of [[0, 'website', '.hero--home'], [1, 'geo', '#pricing-diy']]) {
      await open();
      await page.locator('.projects a').nth(i).click();
      await page.locator(arrived).waitFor();
      assert.equal((await events('links_click')).at(-1).entry, entry);
      if (entry === 'geo') {
        assert.equal(new URL(page.url()).pathname + new URL(page.url()).search, geo + forwarded);
        const buy = new URL(await page.locator('[data-plan="starter"]').getAttribute('href'));
        assert.equal(buy.searchParams.get('utm_source'), 'instagram');
        assert.equal(buy.searchParams.get('utm_campaign'), 'bio');
      }
    }
  }

  await page.goto('/geo?r=ig&utm_source=instagram');
  assert.equal(await page.locator('meta[name=robots]').count(), 0);
  await page.waitForSelector('.clinic a[href*="utm_source=instagram"]');
  const scan = new URL(await page.locator('.geo-extras a').first().getAttribute('href'));
  assert.equal(scan.origin + scan.pathname + scan.hash, 'https://unboundgeo.com/intro#scan');
  assert.equal(scan.searchParams.get('utm_source'), 'instagram');
  assert.equal(await page.locator('.clinic .text-link').getAttribute('href'), scan.href);
  await page.locator('.geo-extras a').last().click();
  const kit = page.locator('.kit-list__item').first();
  await kit.waitFor();
  assert.ok((await kit.getAttribute('href')).endsWith('?r=ig-bio&utm_source=instagram&utm_medium=social&utm_campaign=daniel_geo&utm_content=profile'));
  for (const width of [320, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    for (const path of ['/', '/es', '/geo', '/en/geo', '/links', '/en/links', '/crecer']) {
      await page.goto(path);
      await page.evaluate(() => document.fonts.ready);
      assert.equal(await page.locator('h1').count(), 1);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), width, path + ' at ' + width);
      // The page clips sideways, so a button that is too wide does not show up above.
      assert.equal(await page.locator('.profiles a, .projects a, .projects svg').evaluateAll(els => els.filter(el =>
        el.getBoundingClientRect().right > el.closest('ul').getBoundingClientRect().right + .5).length), 0, path + ' cuts a button at ' + width);
      const cta = await page.locator('.hero .action').first().boundingBox();
      // Leave room for Daniel's portrait above the headline on small screens.
      const limit = width <= 400 && path.endsWith('/geo') ? 580 : 720;
      assert.ok(cta.y + cta.height <= limit, path + ' CTA at ' + width + ' bottom ' + (cta.y + cta.height));
    }
  }
  assert.deepEqual(errors, []);
  console.log('EN and ES passed for growth services, GEO report, checkout, personal calendar, attribution, mobile layouts and the standalone diagnostic.');
});
