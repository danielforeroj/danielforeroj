import type { Utm } from './ai/types';

const UTM_KEYS = ['source', 'medium', 'campaign', 'content', 'term'] as const;

export function readUtm(params: URLSearchParams): Utm {
  const utm: Utm = {};
  for (const key of UTM_KEYS) {
    const value = params.get(`utm_${key}`);
    if (value) utm[key] = value.slice(0, 200);
  }
  return utm;
}

function cleanSource(value: string): string {
  const suffix = /(?:-bio)+$/;
  return value
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, '')
    .replace(suffix, '')
    .slice(0, 50)
    .replace(suffix, '');
}

// Expand only the two short GEO bio codes. The browser keeps the original
// query, including across language switches and changes to the plan selector.
export function campaignSearch(path: string, search: string): string {
  if (path !== '/geo') return search;
  const params = new URLSearchParams(search);
  const code = params.get('r')?.toLowerCase();
  if (code !== 'ig' && code !== 'tk') return search;

  params.set('r', code + '-bio');
  const defaults = {
    utm_source: code === 'ig' ? 'instagram' : 'tiktok',
    utm_medium: 'social',
    utm_campaign: 'daniel_geo',
    utm_content: 'profile',
  };
  for (const [key, value] of Object.entries(defaults)) {
    if (!params.get(key)) params.set(key, value);
  }
  return '?' + params.toString();
}

// Fully tagged URLs from existing campaigns are still supported.
export function profileRef(params: URLSearchParams): string {
  if (params.get('utm_medium') !== 'social' || params.get('utm_content') !== 'profile') return '';
  switch (params.get('utm_source')?.toLowerCase()) {
    case 'instagram': return 'ig-bio';
    case 'tiktok': return 'tk-bio';
    default: return '';
  }
}

export function isBioLanding(path: string, search: string) {
  return path === '/links' || (path === '/geo' && !!profileRef(new URLSearchParams(search)));
}

function source(params: URLSearchParams, fallback = ''): string {
  return cleanSource(params.get('r') || '') || cleanSource(params.get('src') || '') || cleanSource(profileRef(params) || fallback);
}

function bioSource(src: string, fallback: string): string {
  return src ? `${src}-bio` : fallback;
}

export function outgoingR(search: string): string {
  const params = new URLSearchParams(search);
  return bioSource(source(params, params.get('utm_source') || ''), 'links');
}

export function entryQuery(search: string, target: 'lead' | 'kits' | 'kit' | 'home'): string {
  const params = new URLSearchParams(search);
  const utm = readUtm(params);
  const src = source(params, target === 'home' ? '' : utm.source);
  const query = new URLSearchParams();
  const fromBio = /-bio$/i.test(params.get('r') || params.get('src') || profileRef(params));
  const r = target === 'lead' ? bioSource(src, 'links')
    : target === 'kit' ? bioSource(src, 'kits')
    : target === 'home' && fromBio ? bioSource(src, '')
    : src;
  if (r) query.set('r', r);
  for (const key of UTM_KEYS) {
    const value = utm[key];
    if (value) query.set(`utm_${key}`, value);
  }
  const encoded = query.toString();
  return encoded ? `?${encoded}` : '';
}
