// Lead capture for the entry pages that are not the AI guide: /crecer (growth
// diagnostic), report and kit gates, and /work-w-me (founders).
//
// Why not /api/ai/identify: that endpoint validates the answers against the AI
// guide's own questionnaire (an unknown key is rejected), requires a business
// link and consent, and emails an access code for the resource library. None of
// that fits a lead that answered different questions.
//
// Unbound App stores the submission for triage with a canonical page URL and
// structured UTM fields. Keep the readable header for notifications too.
//
//   [danielforeroj.com/crecer] diagnostico de crecimiento
//   r: ig-123
//   ...
//
// The attribution is read exactly as /ai reads it (lib/ai/context.ts
// attribution(): ?r=, then ?src=, then utm_source, kept for the visit).
//
// It is called cross-origin rather than through the /api/ai rewrite: the
// endpoint already allows https://danielforeroj.com by CORS, and a direct call
// keeps the visitor's own IP on the request, which is what its per-IP rate
// limit counts.

import { attribution, pushEvent } from './ai/context';
import type { Lang } from './i18n';
import { SITE } from '../data/siteConfig';

/** Also answers GET with the form proof (lib/formProof.ts). */
export const LEAD_ENDPOINT = 'https://unboundoperators.app/api/contact';

/** Daniel's intro call, the same booking page /virtual-coffee embeds. */
const BOOKING_URL = 'https://unboundoperators.app/book/danielforeroj/intro-call';

export function introBookingUrl(placement: 'diagnostic' | 'work' | 'kit') {
  const { src, utm } = attribution();
  const url = new URL(BOOKING_URL);
  url.searchParams.set('utm_source', utm.source || 'danielforeroj');
  url.searchParams.set('utm_medium', utm.medium || placement);
  if (utm.campaign) url.searchParams.set('utm_campaign', utm.campaign);
  url.searchParams.set('utm_content', utm.content ? utm.content + '-df-' + placement : src || 'direct');
  if (utm.term) url.searchParams.set('utm_term', utm.term);
  return url.href;
}

/** Which entry page sent the lead. Also the tag at the top of the message. */
export type LeadPage = 'crecer' | 'work' | 'report' | 'kit';

const TAG: Record<LeadPage, string> = {
  crecer: 'diagnostico de crecimiento',
  work: 'work with me',
  // The email gate of a report at /d/<slug> (pages/ReportPage.tsx).
  report: 'report gate',
  // The gate of a kit a faceless video promises, /kit/<slug> (pages/KitPage.tsx).
  kit: 'kit del video',
};

export type LeadInput = {
  page: LeadPage;
  /** The path the visitor was on, e.g. /crecer or /en/grow. */
  path: string;
  lang: Lang;
  name: string;
  email: string;
  company?: string;
  website?: string;
  phone?: string;
  /** Body lines under the header: answers, the readout shown, a free-text message. */
  lines: string[];
  /** Honeypot. Must stay empty. */
  hp: string;
  /**
   * 'none' records the lead and pings no one (2026-11-20): a report gate, whose opens
   * already reach Daniel alone, by DM, from the app's tracker.
   */
  notify?: 'none';
  /**
   * The proof useFormProof() fetched when the form or gate became visible, sent as `t`
   * only when it is a non-empty string. The server reads the time since that GET, and a
   * proof younger than 3 seconds counts as a bot, so a submit no person typed (a known
   * reader recorded automatically) must leave it out.
   */
  proof?: string;
};

export type LeadResult = { ok: true } | { ok: false; status: number };

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function leadMessage(p: Pick<LeadInput, 'page' | 'path' | 'lang' | 'lines'>): string {
  const attr = attribution();
  const utm = Object.entries(attr.utm)
    .map(([k, v]) => `${k}=${v}`)
    .join(' ');
  const head = [
    `[danielforeroj.com${p.path}] ${TAG[p.page]}`,
    `r: ${attr.src || '(directo)'}`,
    `idioma: ${p.lang}`,
    utm ? `utm: ${utm}` : '',
    attr.referrer ? `referrer: ${attr.referrer}` : '',
  ].filter(Boolean);
  return [...head, '', ...p.lines].join('\n').slice(0, 5000);
}

export async function sendLead(p: LeadInput): Promise<LeadResult> {
  const body = {
    site: 'danielforeroj',
    page: SITE.url + p.path,
    utm: attribution().utm,
    name: p.name.trim(),
    email: p.email.trim(),
    company: p.company?.trim() || undefined,
    website: p.website?.trim() || undefined,
    phone: p.phone?.trim() || undefined,
    message: leadMessage(p),
    hp: p.hp,
    notify: p.notify,
    t: typeof p.proof === 'string' && p.proof ? p.proof : undefined,
  };
  if (import.meta.env.MODE === 'mock') {
    console.info('[lead] mock submit', body);
    return { ok: true };
  }
  try {
    const res = await fetch(LEAD_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    if (!res.ok) return { ok: false, status: res.status };
    pushEvent({ event: 'lead_submit', page: p.page, lang: p.lang, r: attribution().src });
    return { ok: true };
  } catch {
    return { ok: false, status: 0 };
  }
}
