// Run after npm run build.
import assert from 'node:assert/strict';
import { withPreview } from './local-browser.mjs';

await withPreview(async context => {
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const stage = page.locator('.portrait-stage');
  const photo = stage.locator('img.portrait-stage__photo');
  const nebula = stage.locator('canvas.nebula');

  const waitForScene = (state, checkColors = false) => page.waitForFunction(async ({ state, checkColors }) => {
    if (state === 'reduced' && !matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    const canvas = document.querySelector('.portrait-stage canvas.nebula');
    if (!canvas?.width || !canvas.height) return state === 'reduced';
    const context = canvas.getContext('2d');
    if (!context) return false;

    const snapshot = () => {
      const { width, height } = canvas;
      const pixels = context.getImageData(0, 0, width, height).data;
      let hash = 2166136261;
      for (const pixel of new Uint32Array(pixels.buffer)) hash = Math.imul(hash ^ pixel, 16777619);
      return { hash, pixels };
    };

    const first = snapshot();
    if (checkColors) {
      let transparent = false;
      let turquoise = false;
      let red = false;
      const { pixels } = first;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i];
        const g = pixels[i + 1];
        const b = pixels[i + 2];
        const a = pixels[i + 3];
        transparent ||= a === 0;
        turquoise ||= a >= 16 && g > r + 20 && b > r + 20;
        red ||= a >= 16 && r > g + 30 && r > b + 25;
        if (transparent && turquoise && red) break;
      }
      if (!transparent || !turquoise || !red) return false;
    }

    for (let sample = 0; sample < 3; sample++) {
      await new Promise(resolve => setTimeout(resolve, 100));
      if (snapshot().hash !== first.hash) return state === 'running';
    }
    return state !== 'running';
  }, { state, checkColors }, { timeout: 5000, polling: 50 }).catch(cause => {
    throw new Error(`Nebula did not reach its ${state} state`, { cause });
  });

  for (const width of [390, 1280]) {
    await page.setViewportSize({ width, height: 844 });
    for (const path of ['/es', '/', '/geo', '/en/geo', '/links', '/en/links']) {
      try {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await page.goto(path);
        await stage.waitFor();
        await photo.waitFor();
        await page.waitForFunction(() => {
          const image = document.querySelector('.portrait-stage img.portrait-stage__photo');
          if (!image?.complete || !image.naturalWidth || new URL(image.currentSrc).pathname !== '/daniel-forero.jpg') return false;
          const { top, bottom, left, right } = image.getBoundingClientRect();
          return top < innerHeight && bottom > 0 && left < innerWidth && right > 0;
        }, null, { timeout: 5000 });

        assert.equal(await page.locator('.hero .motion-toggle, .client-gallery button').count(), 0);
        await nebula.waitFor();
        await waitForScene('running', path === '/es');
        const fieldImages = stage.locator('img[src*="field.webp"], img[src*="field-small.webp"], img[srcset*="field.webp"], img[srcset*="field-small.webp"]');
        assert.equal(await fieldImages.count(), 0, 'The portrait stage still contains a field image');

        await page.emulateMedia({ reducedMotion: 'reduce' });
        await waitForScene('reduced');
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await waitForScene('running');

        if (path === '/') {
          await page.evaluate(() => window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }));
          assert.ok(await stage.evaluate(element => element.getBoundingClientRect().bottom <= 0));
          await waitForScene('offscreen');
          await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
          await waitForScene('running');
        }
      } catch (cause) {
        throw new Error(`Portrait motion check failed on ${path} at ${width}×844`, { cause });
      }
    }
  }
  await page.goto('/geo');
  const gallery = page.locator('.client-gallery');
  const track = gallery.locator('.client-gallery__track');
  await gallery.scrollIntoViewIfNeeded();
  const logos = gallery.locator('ul:first-child img');
  assert.equal(await logos.count(), 17);
  assert.ok(await logos.evaluateAll(images => images.every(img => img.complete && img.naturalWidth > 0 && img.alt)));
  const motion = () => track.evaluate(el => getComputedStyle(el).transform);
  const position = await motion();
  await page.waitForFunction(first =>
    getComputedStyle(document.querySelector('.client-gallery__track')).transform !== first, position);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await motion(), 'none');
  assert.equal(await gallery.locator('img:visible').count(), 17);
  await page.emulateMedia({ reducedMotion: 'no-preference' });

  // Advance the actual simulation in fixed time so that ambient drift can't
  // masquerade as a response to a cursor or a single tap on the red plume.
  await page.clock.install({ time: new Date('2026-12-20T04:00:00Z') });
  await page.clock.pauseAt(new Date('2026-12-20T04:00:02Z'));
  const session = await context.newCDPSession(page);
  for (const touch of [false, true]) {
    await page.setViewportSize({ width: touch ? 390 : 1280, height: 844 });
    await page.goto(touch ? '/links' : '/es');
    await nebula.waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.clock.runFor(320);
    const region = await nebula.boundingBox();
    const x = region.x + region.width * .303;
    const y = region.y + region.height * .5;
    const density = () => nebula.evaluate(canvas => {
      const { width: w, height: h } = canvas;
      const data = canvas.getContext('2d').getImageData(.273 * w, .467 * h, .06 * w, .066 * h).data;
      let total = 0;
      for (let i = 3; i < data.length; i += 4) total += data[i];
      return total;
    });
    const initial = await density();
    if (touch) {
      await session.send('Emulation.setTouchEmulationEnabled', { enabled: true });
      await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await page.mouse.move(x, y);
    }
    await page.clock.runFor(192);
    assert.ok(await density() < initial * .75, (touch ? 'Tap' : 'Pointer') + ' should displace the particles');
    if (!touch) await page.mouse.move(0, 0);
    await page.clock.runFor(1088);
    assert.ok(await density() > initial * .75, 'Particles should settle back into the cloud');
  }
  console.log('Client gallery, portrait, real-time particles, pointer, tap and reduced motion passed.');
});
