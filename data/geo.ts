import type { Lang } from '../lib/i18n';
import { outgoingR, readUtm } from '../lib/social';

export const DIY = [
  { id: 'local', name: 'Local', price: 19, questions: 12, rivals: 3, custom: false },
  { id: 'starter', name: 'Starter', price: 49, questions: 30, rivals: 5, custom: false },
  { id: 'growth', name: 'Growth', price: 149, questions: 55, rivals: 10, custom: true },
  { id: 'scale', name: 'Scale', price: 399, questions: 200, rivals: 20, custom: true },
] as const;

export const DFY = [
  { id: 'managed', name: 'Visibility Crew', price: 1500 },
  { id: 'managed_plus', name: 'Visibility Crew Plus', price: 2500 },
] as const;

// Match Unbound GEO's /empezar campaign through Dec 31, 2026, Eastern time.
export const OFFER_END = Date.parse('2027-01-01T05:00:00Z');
export const DANIEL_GEO_CALL = 'https://app.theunboundos.com/book/danielforeroj/geo-strategy-call';
type Product = typeof DIY[number] | typeof DFY[number];

export function monthlyPrice(plan: Product, time: number) {
  if (time < OFFER_END) {
    if (plan.id === 'growth') return 49;
    if (plan.id === 'scale') return 199;
  }
  return plan.price;
}

export function geoDestination(plan: Product, lang: Lang, search: string, bio: boolean, time: number) {
  const diy = 'questions' in plan;
  const url = new URL(diy ? 'https://unboundgeo.com/buy/' + plan.id : DANIEL_GEO_CALL);
  if (diy) {
    if (monthlyPrice(plan, time) < plan.price) url.searchParams.set('offer', 'founder');
    url.searchParams.set('lang', lang);
  }
  return withCampaign(url, plan.id, search, bio);
}

export function geoScanUrl(search: string, bio: boolean) {
  // The Unbound GEO dialog consumes #scan on arrival, retaining the UTM query.
  return withCampaign(new URL('https://unboundgeo.com/intro#scan'), 'scan', search, bio);
}

function withCampaign(url: URL, entry: string, search: string, bio: boolean) {
  const utm = readUtm(new URLSearchParams(search));
  const ref = outgoingR(search);
  const site = bio ? 'bio' : 'web';
  url.searchParams.set('utm_source', utm.source || (ref === 'links' ? 'danielforeroj' : ref.replace(/-bio$/, '')));
  url.searchParams.set('utm_medium', utm.medium || (bio ? 'social' : 'referral'));
  url.searchParams.set('utm_campaign', utm.campaign || (entry === 'scan' ? 'geo-scan' : 'geo-' + site));
  url.searchParams.set('utm_content', [utm.content, 'df', site, entry].filter(Boolean).join('-'));
  if (utm.term) url.searchParams.set('utm_term', utm.term);
  return url.href;
}

export const GEO_COPY = {
  es: {
    title: 'Unbound GEO | Posicionamiento en IA',
    heading: '¿La IA recomienda tu marca o la de',
    accent: 'tu competencia?',
    description: 'Unbound GEO te muestra a quién recomienda la IA, qué fuentes cita y qué cambiar en tu web. Puedes hacerlo tú o dejarlo en manos de mi equipo.',
    compare: 'Hacerlo yo',
    delegate: 'Delegarlo',
    from: 'Desde',
    diy: 'Hazlo tú',
    diyBody: 'Con los planes DIY eliges las preguntas de tus clientes. Cada semana puedes comparar competidores y fuentes. Tu equipo aplica las mejoras que sugiere la plataforma.',
    coverage: 'Todos los planes incluyen ChatGPT y Gemini. Growth añade Perplexity y Scale también incluye Claude.',
    custom: 'preguntas personalizadas',
    catalog: 'preguntas del catálogo',
    rivals: 'competidores',
    choose: 'Elegir',
    month: '/mes',
    deal: 'Precio de lanzamiento por 12 meses si te suscribes antes del 1 de enero de 2027.',
    then: 'Desde el mes 13',
    dfy: 'Lo hacemos por ti',
    dfyBody: 'En los planes DFY mi equipo analiza las respuestas, prepara cambios para tu web y trabaja en las fuentes que cita la IA. Ambos incluyen Scale.',
    call: 'Agenda 30 minutos conmigo por Google Meet para revisar tu marca y definir el alcance.',
    book: 'Agendar con Daniel',
    managed: 'Un mercado y un idioma. Dos mejoras al mes listas para publicar e informes cada dos semanas. Mínimo de tres meses.',
    managed_plus: 'Dos mercados o idiomas. Gestionamos tu sitio con ocho mejoras al mes. Incluye relaciones públicas, enlaces en otros sitios e informes semanales.',
    scan: 'Probar el escaneo gratis',
    resources: 'Kits de mis videos',
  },
  en: {
    title: 'Unbound GEO | AI visibility plans',
    heading: 'Does AI recommend your brand or',
    accent: 'a competitor?',
    description: 'Unbound GEO shows who AI recommends, which sources it cites and what to change on your site. Do it yourself or let my team handle it.',
    compare: 'Do it myself',
    delegate: 'Hire the team',
    from: 'From',
    diy: 'Do it yourself',
    diyBody: 'Choose the questions your customers ask. With DIY plans, you track competitors and sources every week and make the suggested changes on your site.',
    coverage: 'All plans include ChatGPT and Gemini. Growth adds Perplexity, and Scale also includes Claude.',
    custom: 'custom questions',
    catalog: 'questions from the catalog',
    rivals: 'competitors',
    choose: 'Choose',
    month: '/mo',
    deal: 'Get the launch price for 12 months when you subscribe before January 1, 2027.',
    then: 'From month 13',
    dfy: 'Done for you',
    dfyBody: 'With a DFY plan my team analyzes AI answers, prepares changes for your site and works on the sources AI cites. Both plans include Scale.',
    call: 'Book 30 minutes with me on Google Meet to review your brand and agree on scope.',
    book: 'Book with Daniel',
    managed: 'One market and one language. Two ready-to-publish improvements a month and reports every two weeks. Three-month minimum.',
    managed_plus: 'Two markets or languages. We manage your site with eight improvements a month, plus PR, backlinks and weekly reports.',
    scan: 'Try the free scan',
    resources: 'Video kits',
  },
};
