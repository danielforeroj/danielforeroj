import assert from 'node:assert/strict';
import { entryQuery, outgoingR } from '../lib/social';

assert.equal(outgoingR('?r=IG'), 'ig-bio');
assert.equal(outgoingR('?r=IG-bio-bio'), 'ig-bio');
assert.equal(outgoingR('?src=TikTok&r=%24%25'), 'tiktok-bio');
assert.equal(outgoingR('?utm_source=Instagram'), 'instagram-bio');
assert.equal(outgoingR(''), 'links');
const longSource = outgoingR(`?r=${'a'.repeat(100)}`);
assert.equal(outgoingR(`?r=${longSource}`), longSource);

const campaign = '?r=ig-bio&utm_campaign=dec&utm_medium=social&utm_content=quick+tip&email=private';
assert.equal(entryQuery(campaign, 'lead'), '?r=ig-bio&utm_medium=social&utm_campaign=dec&utm_content=quick+tip');
assert.equal(entryQuery(campaign, 'kits'), '?r=ig&utm_medium=social&utm_campaign=dec&utm_content=quick+tip');
assert.equal(entryQuery(entryQuery(campaign, 'kits'), 'kit'), entryQuery(campaign, 'lead'));
assert.equal(entryQuery(campaign, 'home'), entryQuery(campaign, 'lead'));
assert.equal(entryQuery('?r=ig-clip', 'home'), '?r=ig-clip');
assert.equal(entryQuery('', 'lead'), '?r=links');
assert.equal(entryQuery('', 'kits'), '');
assert.equal(entryQuery('', 'kit'), '?r=kits');
assert.equal(entryQuery('', 'home'), '');
assert.equal(entryQuery('?utm_source=ig', 'home'), '?utm_source=ig');
assert.equal(entryQuery('?utm_source=ig', 'lead'), '?r=ig-bio&utm_source=ig');

const storage = new Map<string, string>();
const location = { search: '?r=yt-clip&utm_campaign=first' };
const document = { referrer: 'https://example.com' };
Object.defineProperties(globalThis, {
  window: {
    value: {
      location,
      sessionStorage: {
        getItem: (key: string) => storage.get(key),
        setItem: (key: string, value: string) => storage.set(key, value),
      },
    },
    configurable: true,
  },
  document: { value: document, configurable: true },
});

const { attribution } = await import('../lib/ai/context');
assert.equal(attribution().src, 'yt-clip');
location.search = '?r=ig-fd-medir';
assert.equal(attribution().src, 'yt-clip');
location.search = '?r=ig-bio&utm_campaign=bio-a';
assert.equal(attribution().src, 'ig-bio');
document.referrer = 'https://danielforeroj.com/ai';
location.search = '';
assert.equal(attribution().referrer, 'https://example.com');
assert.equal(attribution().utm.campaign, 'bio-a');
location.search = '?src=ig-bio&utm_campaign=bio-b';
assert.equal(attribution().utm.campaign, 'bio-b');
location.search = '?r=ig-bio';
assert.equal(attribution().utm.campaign, 'bio-b');
location.search = '?r=links';
assert.equal(attribution().src, 'links');
assert.deepEqual(attribution().utm, {});

console.log('Social attribution checks passed.');
