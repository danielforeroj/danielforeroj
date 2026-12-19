// Run against the production HTML and hydration bundle, with all traffic
// outside the local preview intercepted (including analytics and contact).
import { preview } from 'vite';
import { chromium } from 'playwright';

export async function withPreview(task) {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0, open: false } });
  let browser;
  try {
    browser = await chromium.launch();
    const origin = new URL(server.resolvedUrls.local[0]).origin;
    const context = await browser.newContext({ baseURL: origin, reducedMotion: 'reduce' });
    await context.route('**/*', route => {
      const url = new URL(route.request().url());
      if (url.origin === origin && !url.pathname.startsWith('/api/')) return route.continue();
      return route.fulfill({ status: 204 });
    });
    await task(context);
  } finally {
    await browser?.close();
    await server.close();
  }
}
