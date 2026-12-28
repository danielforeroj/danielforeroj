// Static files for /conferences-contact, which a function renders outside the
// React bundle. Nothing here is private: fonts, the public portrait, the nebula.
//
//   node scripts/contact-assets.mjs           after every build: fonts + script into dist/contact
//   node scripts/contact-assets.mjs --images  by hand, when lib/nebula.ts or the portrait change:
//                                             rewrites the two images in public/contact
import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { transformWithEsbuild } from 'vite';

const root = new URL('../', import.meta.url);
const at = path => new URL(path, root);

async function nebulaScript() {
  // The live canvas starts on the exact frame of the still image, then takes over.
  const source = await readFile(at('lib/nebula.ts'), 'utf8') + `
    const canvas = document.querySelector('canvas');
    if (canvas && mountNebula(canvas)) canvas.closest('.hero')!.classList.add('is-live');`;
  const { code } = await transformWithEsbuild(source, 'nebula.ts', { minify: true, sourcemap: false, target: 'es2020' });
  return code;
}

if (process.argv.includes('--images')) {
  const [{ default: sharp }, { chromium }] = await Promise.all([import('sharp'), import('playwright')]);
  await mkdir(at('public/contact/'), { recursive: true });
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage({ deviceScaleFactor: 1.6, reducedMotion: 'reduce' });
    await page.setContent('<main class="hero"><div><canvas style="display:block;width:470px;height:376px"></canvas></div></main>');
    await page.addScriptTag({ type: 'module', content: await nebulaScript() });
    await page.waitForSelector('.is-live');
    const png = await page.evaluate(() => document.querySelector('canvas').toDataURL('image/png'));
    const still = await sharp(Buffer.from(png.split(',')[1], 'base64')).flatten({ background: '#06090e' }).webp({ quality: 74, effort: 6 }).toBuffer();
    await writeFile(at('public/contact/nebula.webp'), still);
  } finally {
    await browser.close();
  }
  const portrait = await sharp(await readFile(at('public/daniel-forero.jpg'))).resize(640).webp({ quality: 74, effort: 6 }).toBuffer();
  await writeFile(at('public/contact/portrait.webp'), portrait);
} else {
  await mkdir(at('dist/contact/'), { recursive: true });
  const fonts = 'node_modules/@fontsource-variable/';
  await Promise.all([
    copyFile(at(fonts + 'space-grotesk/files/space-grotesk-latin-wght-normal.woff2'), at('dist/contact/space-grotesk.woff2')),
    copyFile(at(fonts + 'dm-sans/files/dm-sans-latin-wght-normal.woff2'), at('dist/contact/dm-sans.woff2')),
    nebulaScript().then(code => writeFile(at('dist/contact/nebula.js'), code)),
  ]);
  console.log('[contact] fonts and nebula script written to dist/contact');
}
