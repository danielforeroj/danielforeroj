// Render localized 1200x630 link previews from the actual site. Run after a build.
import { withPreview } from './local-browser.mjs';

await withPreview(async context => {
  const page = await context.newPage();
  await page.setViewportSize({ width: 1200, height: 630 });
  for (const [path, name] of [['/', 'profile-en'], ['/es', 'profile-es'], ['/en/links', 'geo-en'], ['/links', 'geo-es']]) {
    await page.goto(path);
    await page.addStyleTag({ content: `
      .site-header { position: absolute; inset: 55px auto auto 70px; }
      .site-header__inner { min-height: auto; width: auto; border: 0; }
      .brand-mark { font-size: 34px; gap: 14px; }
      .brand-mark img { width: 42px; }
      .site-nav, .site-header__end, .intro__actions, .plan-links { display: none; }
      .hero__inner { height: 630px; width: 1060px; padding: 80px 0 0; }
      .hero h1 { font-size: 69px; margin-top: 12px; }
      :lang(en) .hero h1 { font-size: 65px; }
      .hero--geo h1 { font-size: 69px; }

      .portrait-stage { width: 53%; bottom: 0; }
      .hero__body { font-size: 22px; max-width: 24em; }
      .hero--geo .hero__body { display: none; }
      .hero .engines { margin-top: 32px; }
      .hero .engines li { font-size: 18px; }
    ` });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => {
      const canvas = document.querySelector('canvas.nebula');
      return canvas && canvas.width === Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
    });
    await page.screenshot({ path: 'public/' + name + '.jpg', type: 'jpeg', quality: 91 });
  }
});
