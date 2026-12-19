// Browser-side context for the funnel: language, attribution, the anonymous
// session id, and GTM events. Every storage access is guarded, because most
// visitors arrive in Instagram and TikTok in-app browsers where storage can be
// missing or throw, and the flow has to work anyway.

import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { basePath, langOfPath, localePath } from '../i18n';
import { campaignSearch, profileRef, readUtm } from '../social';
import type { Lang, Utm } from './types';

const isBrowser = typeof window !== 'undefined';

function store(kind: 'session' | 'local') {
  try {
    return kind === 'session' ? window.sessionStorage : window.localStorage;
  } catch {
    return null;
  }
}

export function readStore(key: string, kind: 'session' | 'local' = 'session'): string | null {
  try {
    return store(kind)?.getItem(key) ?? null;
  } catch {
    return null;
  }
}

export function writeStore(key: string, value: string, kind: 'session' | 'local' = 'session') {
  try {
    store(kind)?.setItem(key, value);
  } catch {
    /* storage unavailable, state stays in memory */
  }
}

/**
 * Links posted before the funnel had an English URL carry ?lang=en or ?lang=es.
 * The language is the URL now (/ai is Spanish, /en/ai English), so such a link
 * is moved to the URL it means, with every other parameter (r, utm_*) kept.
 * A ?lang= that already matches the page is left alone.
 */
export function useLegacyLangParam() {
  const location = useLocation();
  const navigate = useNavigate();
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const wanted = params.get('lang');
    if ((wanted !== 'es' && wanted !== 'en') || wanted === langOfPath(location.pathname)) return;
    params.delete('lang');
    const query = params.toString();
    navigate(`${localePath(basePath(location.pathname), wanted)}${query ? `?${query}` : ''}${location.hash}`, {
      replace: true,
    });
  }, [location, navigate]);
}

const SESSION_KEY = 'dfj_ai_session';

function uuid(): string {
  try {
    if (crypto?.randomUUID) return crypto.randomUUID();
  } catch {
    /* fall through */
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

export function sessionId(): string {
  const existing = readStore(SESSION_KEY);
  if (existing) return existing;
  const id = uuid();
  writeStore(SESSION_KEY, id);
  return id;
}

const ATTR_KEY = 'dfj_ai_attr';

function currentCampaign() {
  const { pathname, search } = window.location;
  return new URLSearchParams(campaignSearch(basePath(pathname), search));
}

export type Attribution = { src: string; utm: Utm; referrer: string };

/**
 * Keep the first touch across pages within a visit. A new explicit bio entry
 * in the same tab can start a visit with a different source or campaign.
 */
export function attribution(): Attribution {
  if (!isBrowser) return { src: '', utm: {}, referrer: '' };
  const params = currentCampaign();
  const utm = readUtm(params);
  const explicitSource = (params.get('r') || params.get('src') || profileRef(params)).slice(0, 60);
  const isBio = explicitSource.endsWith('-bio') || params.get('r') === 'links';
  const saved = readStore(ATTR_KEY);
  if (saved) {
    try {
      const previous = JSON.parse(saved) as Attribution;
      const newCampaign = utm.campaign && previous.utm?.campaign !== utm.campaign;
      if (!isBio || (previous.src === explicitSource && !newCampaign)) return previous;
    } catch {
      /* re-derive */
    }
  }
  const attr: Attribution = {
    src: explicitSource || (utm.source || '').slice(0, 60),
    utm,
    referrer: (document.referrer || '').slice(0, 500),
  };
  writeStore(ATTR_KEY, JSON.stringify(attr));
  return attr;
}

type DataLayerEvent =
  | { event: 'ai_funnel_step'; step: string; step_index: number; lang: Lang }
  | { event: 'ai_funnel_identify'; lang: Lang }
  | { event: 'ai_funnel_verified'; lang: Lang }
  | { event: 'ai_resource_open'; resource_key: string; lang: Lang }
  | { event: 'lead_submit'; page: 'crecer' | 'work' | 'report' | 'kit'; lang: Lang; r: string }
  | { event: 'links_view' | 'diagnostic_book'; lang: Lang; r: string }
  | { event: 'diagnostic_step'; step: string; step_index: number; lang: Lang; r: string }
  | { event: 'diagnostic_start'; origin: 'grow'; placement: string; lang: Lang; r: string }
  // The kits of the faceless videos (pages/KitPage.tsx): opened, unlocked, a template or sheet used.
  | { event: 'kit_view' | 'kit_unlock'; kit: string; lang: Lang; r: string }
  | { event: 'kit_copy' | 'kit_download'; kit: string; lang: Lang; block: string }
  | { event: 'links_click'; entry: string; r: string; lang: Lang };

export function pushEvent(e: DataLayerEvent) {
  if (!isBrowser) return;
  const w = window as unknown as { dataLayer?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  if (e.event === 'links_view' || e.event === 'links_click') {
    const utm = readUtm(currentCampaign());
    w.dataLayer.push({
      ...e,
      utm_source: utm.source ?? null,
      utm_medium: utm.medium ?? null,
      utm_campaign: utm.campaign ?? null,
      utm_content: utm.content ?? null,
    });
    return;
  }
  w.dataLayer.push(e);
}

/**
 * Keeps <html lang> on the language being read. Layout already sets it from the
 * URL on every navigation; this is for the reader, where a resource can be in a
 * different language from the page around it.
 */
export function useHtmlLang(lang: Lang) {
  React.useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
}

export const prefersReducedMotion = () =>
  isBrowser && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
