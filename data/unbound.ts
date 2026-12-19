import type { Lang } from '../lib/i18n';

type Localized<T = string> = Record<Lang, T>;
export type AgencyKey = 'frontier' | 'tradbiz';
type ProductKey = 'geo' | 'onduty' | 'selah' | 'os';
export type VerticalKey = ProductKey | AgencyKey;

export type Vertical = {
  brand: string;
  href: Localized;
  subverticals: (Localized & { path?: string })[];
} & (
  | { kind: 'PRODUCT'; key: ProductKey }
  | { kind: 'SERVICE'; key: AgencyKey }
);

export type SubService = {
  slug: string;
  name: Localized;
  href: Localized;
};

export type ServiceFamily = SubService & { subServices: SubService[] };

const same = (value: string): Localized => ({ en: value, es: value });
const agencySites: Record<AgencyKey, Localized> = {
  frontier: same('https://withunbound.com'),
  tradbiz: { en: 'https://unboundgrowthpartners.com', es: 'https://unboundgrowthpartners.com/es' },
};

// HQ chapter order and scopes from unboundhq.io and unboundhq.io/es.
// Product links point to the closest published explanation or module.
export const VERTICALS: Vertical[] = [
  {
    key: 'geo',
    kind: 'PRODUCT',
    brand: 'Unbound GEO',
    href: same('https://unboundgeo.com'),
    subverticals: [
      { en: 'GEO (AI recommendations)', es: 'GEO (recomendaciones de IA)', path: 'geo' },
      { en: 'SEO (Google rank)', es: 'SEO (posición en Google)', path: 'seo' },
      { en: 'AEO (the answer box)', es: 'AEO (la caja de respuestas)', path: 'aeo' },
      { en: 'social media', es: 'redes sociales', path: 'next-moves' },
      { en: 'weekly rescans', es: 'escaneos semanales', path: 'method' },
      { en: 'diagnosis', es: 'diagnóstico', path: 'report/example' },
      { en: 'done for you fixes', es: 'arreglos hechos por nosotros', path: 'managed' },
    ],
  },
  {
    key: 'onduty',
    kind: 'PRODUCT',
    brand: 'OnDuty',
    href: same('https://alwaysonduty.io'),
    subverticals: [
      { en: 'indexes what you already have', es: 'indexa lo que ya tienes', path: 'integrations' },
      { en: 'answers questions about your business', es: 'responde preguntas sobre tu negocio', path: 'use-cases' },
      { en: 'shows its evidence', es: 'muestra su evidencia', path: 'context' },
      { en: 'shows what needs you today', es: 'muestra qué te necesita hoy', path: 'use-cases' },
      { en: 'acts only on a permit', es: 'actúa solo con permiso', path: 'context' },
    ],
  },
  {
    key: 'selah',
    kind: 'PRODUCT',
    brand: 'Selah',
    href: same('https://selahcore.com'),
    subverticals: [
      { en: 'every action checked against your rules first', es: 'cada acción revisada contra tus reglas primero', path: 'how-it-works' },
      { en: 'replies checked against your facts before they send', es: 'respuestas revisadas contra tus datos antes de enviarse', path: 'how-it-works' },
      { en: 'a person decides what is held', es: 'una persona decide lo retenido', path: 'how-it-works' },
      { en: 'a record of who and why', es: 'un registro de quién y por qué', path: 'how-it-works' },
      { en: 'works with any agent', es: 'funciona con cualquier agente' },
      { en: 'for enterprises, AI companies and personal agents', es: 'para empresas, compañías de IA y agentes personales' },
    ],
  },
  {
    key: 'os',
    kind: 'PRODUCT',
    brand: 'Unbound OS',
    href: { en: 'https://theunboundos.com/en', es: 'https://theunboundos.com/es' },
    subverticals: [
      { en: 'tasks and projects', es: 'tareas y proyectos', path: 'modules/core' },
      { en: 'CRM and pipeline', es: 'CRM y pipeline', path: 'modules/crm' },
      { en: 'documents, proposals and library', es: 'documentos, propuestas y biblioteca', path: 'modules/documents' },
      { en: 'calendar and booking', es: 'calendario y agenda', path: 'modules/calendar' },
      { en: 'forms', es: 'formularios', path: 'modules/forms' },
      { en: 'finance', es: 'finanzas', path: 'modules/finance' },
      { en: 'clients and portal', es: 'clientes y portal', path: 'modules/clients' },
      { en: 'skills', es: 'skills', path: 'modules/skills' },
      { en: 'KOL and media', es: 'KOL y medios', path: 'modules/kol' },
      { en: 'AI agents over MCP', es: 'agentes de IA por MCP', path: 'mcp' },
      { en: 'white label', es: 'marca blanca' },
    ],
  },
  {
    key: 'frontier',
    kind: 'SERVICE',
    brand: 'Unbound',
    href: agencySites.frontier,
    subverticals: [
      { en: 'marketing', es: 'marketing' },
      { en: 'PR', es: 'PR' },
      { en: 'ads', es: 'pauta' },
      { en: 'funnels', es: 'funnels' },
      { en: 'video and VSLs', es: 'video y VSLs' },
      { en: 'tracking', es: 'tracking' },
      { en: 'SEO and AI search', es: 'SEO y búsqueda con IA' },
      { en: 'social and community', es: 'social y comunidad' },
      { en: 'AI operations and agents', es: 'operaciones y agentes de IA' },
      { en: 'business development', es: 'desarrollo de negocio' },
      { en: 'government relations', es: 'relaciones de gobierno' },
      { en: 'sports partnerships', es: 'alianzas deportivas' },
      { en: 'talent', es: 'talento' },
      { en: 'fundraising', es: 'levantamiento de capital' },
    ],
  },
  {
    key: 'tradbiz',
    kind: 'SERVICE',
    brand: 'Unbound Growth Partners',
    href: agencySites.tradbiz,
    subverticals: [
      { en: 'ads', es: 'pauta' },
      { en: 'funnels', es: 'funnels' },
      { en: 'video and VSLs', es: 'video y VSLs' },
      { en: 'full tracking', es: 'tracking completo' },
      { en: 'SEO and AI search', es: 'SEO y búsqueda con IA' },
      { en: 'AI and automation', es: 'IA y automatización' },
      { en: 'brand, PR and communications', es: 'marca, PR y comunicaciones' },
      { en: 'marketing and demand', es: 'marketing y demanda' },
      { en: 'partnerships and growth channels', es: 'alianzas y canales de crecimiento' },
      { en: 'sales and revenue', es: 'ventas e ingresos' },
      { en: 'strategy and GTM', es: 'estrategia y GTM' },
    ],
  },
];

type Entry = [slug: string, en: string, es: string];

function family(agency: AgencyKey, [slug, en, es]: Entry, entries: Entry[]): ServiceFamily {
  const site = agencySites[agency];
  const href = { en: `${site.en}/services/${slug}`, es: `${site.es}/services/${slug}` };
  return {
    slug,
    name: { en, es },
    href,
    subServices: entries.map(([subSlug, subEn, subEs]) => ({
      slug: subSlug,
      name: { en: subEn, es: subEs },
      // Growth Partners presents all four subservices on the family page.
      href: agency === 'frontier' ? same(`${href.en}/${subSlug}`) : href,
    })),
  };
}

// Each agency groups its work differently from the short labels in HQ.
// With Unbound publishes in English. Its Spanish labels here are translations.
export const AGENCY_SERVICES: Record<AgencyKey, ServiceFamily[]> = {
  frontier: [
    family('frontier', ['marketing', 'Marketing', 'Marketing'], [
      ['demand-performance', 'Demand and Performance', 'Demanda y rendimiento'],
      ['seo-ai-search', 'SEO and AI Search', 'SEO y búsqueda con IA'],
      ['social-community', 'Social and Community', 'Redes sociales y comunidad'],
      ['brand-audits', 'Brand and Audits', 'Marca y auditorías'],
    ]),
    family('frontier', ['pr', 'PR and Communications', 'PR y comunicaciones'], [
      ['media-press', 'Media and Press', 'Medios y prensa'],
      ['reputation-founders', 'Reputation and Founders', 'Reputación y perfil de los fundadores'],
      ['strategic-comms', 'Strategic Comms', 'Comunicación estratégica'],
      ['events-speaking', 'Events and Speaking', 'Eventos y conferencias'],
    ]),
    family('frontier', ['business-development', 'Business Development', 'Desarrollo de negocio'], [
      ['ecosystem-bd', 'Ecosystem BD', 'Alianzas con el ecosistema'],
      ['institutional-bd', 'Institutional BD', 'Desarrollo de negocio institucional'],
      ['strategic-advisory', 'Strategic Advisory', 'Asesoría estratégica'],
    ]),
    family('frontier', ['government-relations', 'Government Relations and Institutional Access', 'Relaciones de gobierno y acceso institucional'], [
      ['government-bd', 'Government BD LATAM', 'Desarrollo de negocio con el sector público en Latinoamérica'],
      ['regulatory-navigation', 'Regulatory Navigation', 'Orientación regulatoria'],
      ['institutional-access', 'Institutional Access', 'Acceso institucional'],
    ]),
    family('frontier', ['sports-partnerships', 'Sports and Cultural Partnerships', 'Alianzas deportivas y culturales'], [
      ['sponsorship-brokerage', 'Sponsorship Brokerage', 'Intermediación en patrocinios'],
      ['talent-athletes', 'Talent and Athletes', 'Talento y deportistas'],
      ['latam-sports-access', 'LATAM Sports Access', 'Acceso al deporte latinoamericano'],
    ]),
    family('frontier', ['talent', 'Talent and Team Building', 'Talento y formación de equipos'], [
      ['embedded-teams', 'Embedded Teams', 'Equipos integrados'],
      ['recruiting', 'Recruiting', 'Selección de talento'],
      ['fractional-leadership', 'Fractional Leadership', 'Dirección a tiempo parcial'],
    ]),
    family('frontier', ['ai-operations', 'AI Operations', 'Operaciones con IA'], [
      ['workflow-automation', 'Workflow Automation', 'Automatización de flujos de trabajo'],
      ['marketing-automation', 'Marketing Automation', 'Automatización de marketing'],
      ['ops-optimization', 'Ops Optimization', 'Optimización de operaciones'],
    ]),
    family('frontier', ['fundraising', 'Fundraising and Investor Relations', 'Levantamiento de capital y relaciones con inversionistas'], [
      ['narrative-and-story', 'Narrative and story', 'Narrativa de inversión'],
      ['readiness-and-proof', 'Readiness and proof', 'Preparación y validación'],
      ['access-and-process', 'Access and process', 'Acceso a inversionistas y gestión del proceso'],
    ]),
  ],
  tradbiz: [
    family('tradbiz', ['strategy-and-gtm', 'Strategy and GTM', 'Estrategia y GTM'], [
      ['market-intelligence-and-sizing', 'Market intelligence and sizing', 'Inteligencia y dimensionamiento de mercado'],
      ['positioning-and-messaging', 'Positioning and messaging', 'Posicionamiento y mensajes'],
      ['go-to-market-and-expansion', 'Go to market and expansion planning', 'Plan de salida al mercado y expansión'],
      ['pricing-and-revenue-architecture', 'Pricing and revenue architecture', 'Arquitectura de precios e ingresos'],
    ]),
    family('tradbiz', ['marketing-and-demand', 'Marketing and Demand', 'Marketing y demanda'], [
      ['performance-and-paid-media', 'Performance and paid media', 'Performance y medios pagados'],
      ['seo-and-ai-search', 'SEO and AI search', 'SEO y búsqueda con IA'],
      ['content-and-social', 'Content and social', 'Contenido y social'],
      ['web-landing-and-cro', 'Web, landing pages, and CRO', 'Web, páginas de aterrizaje y CRO'],
    ]),
    family('tradbiz', ['brand-pr-and-communications', 'Brand, PR and Communications', 'Marca, PR y comunicaciones'], [
      ['brand-and-identity', 'Brand and identity', 'Marca e identidad'],
      ['press-and-media-relations', 'Press and media relations', 'Prensa y relaciones con medios'],
      ['reputation-and-reviews', 'Reputation and reviews', 'Reputación y reseñas'],
      ['narrative-and-communications', 'Narrative and communications', 'Narrativa y comunicaciones'],
    ]),
    family('tradbiz', ['ai-and-automation', 'AI and Automation', 'IA y automatización'], [
      ['ai-agents-on-duty', 'The AI brain, On Duty', 'El cerebro de IA, On Duty'],
      ['marketing-and-workflow-automation', 'Marketing and workflow automation', 'Automatización de marketing y flujos de trabajo'],
      ['data-analytics-and-reporting', 'Data, analytics, and reporting', 'Datos, analítica y reportes'],
      ['the-client-platform', 'The client platform', 'La plataforma del cliente'],
    ]),
    family('tradbiz', ['sales-and-revenue', 'Sales and Revenue', 'Ventas e ingresos'], [
      ['sales-enablement-and-process', 'Sales enablement and process', 'Habilitación y proceso de ventas'],
      ['crm-and-pipeline', 'CRM and pipeline', 'CRM y pipeline'],
      ['lead-management-and-follow-up', 'Lead management and follow up', 'Gestión y seguimiento de leads'],
      ['business-development', 'Business development', 'Desarrollo de negocio'],
    ]),
    family('tradbiz', ['partnerships-and-growth-channels', 'Partnerships and Growth Channels', 'Alianzas y canales de crecimiento'], [
      ['partnerships-and-alliances', 'Partnerships and alliances', 'Alianzas y colaboraciones'],
      ['sponsorships-sports-and-culture', 'Sponsorships, sports, and culture', 'Patrocinios, deporte y cultura'],
      ['referral-and-creator-channels', 'Referral and creator channels', 'Canales de referidos y creadores'],
      ['institutional-access', 'Institutional access', 'Acceso institucional'],
    ]),
  ],
};
