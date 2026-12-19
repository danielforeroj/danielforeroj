import type { Lang } from '../lib/i18n';
import type { VerticalKey } from './unbound';

type Example = {
  teams: VerticalKey[];
} & Record<Lang, [service: string, signal: string, work: string, measure: string]>;

// Illustrative decisions, not claims about the outcome of any one engagement.
export const EXAMPLES: Example[] = [
  {
    teams: ['tradbiz', 'frontier'],
    es: [
      'Posicionamiento y mensaje',
      'La IA te recomienda por precio. Tus mejores clientes te eligen por el soporte.',
      'Reviso las respuestas de la IA junto con entrevistas y conversaciones reales. Si el soporte marca la diferencia, lo demostramos en tu portada y en una comparativa con tiempos de respuesta y casos de clientes.',
      '¿Cambia cómo te describen los modelos? ¿Llegan más solicitudes del cliente que buscas?',
    ],
    en: [
      'Positioning and messaging',
      'AI recommends you for your price. Your best customers choose you for support.',
      'I compare AI answers with interviews and actual customer conversations. If support makes the difference, we show response times and customer stories on your homepage and comparison page.',
      'Do models describe you differently? Are more of the right buyers getting in touch?',
    ],
  },
  {
    teams: ['geo', 'frontier'],
    es: [
      'GEO, SEO y contenido',
      'Un comprador pregunta por una solución como la tuya y ChatGPT recomienda a tus competidores.',
      'Identificamos las preguntas en las que faltas y leemos las páginas que cita la IA. Priorizamos las que tienen intención de compra, corregimos problemas de indexación y publicamos respuestas con evidencia propia.',
      'Seguimos tus menciones, las citas a tu dominio y las visitas que terminan en una consulta.',
    ],
    en: [
      'GEO, SEO and content',
      'A buyer asks ChatGPT about a product like yours and gets a list of competitors.',
      'We find the questions you’re missing from and read the pages AI cites. We prioritize questions that signal a buying decision, fix indexing issues and publish answers backed by your own evidence.',
      'We track mentions, citations of your domain and visits that turn into inquiries.',
    ],
  },
  {
    teams: ['frontier', 'tradbiz'],
    es: [
      'Prensa, redes y comunidad',
      'Los medios que cita la IA hablan de tu categoría sin mencionarte.',
      'Ordenamos esas fuentes por relevancia. Preparamos datos para periodistas, una demostración para creadores o una respuesta técnica para la comunidad que ya participa en la conversación.',
      'Medimos qué medios te incluyen, cuáles vuelve a citar la IA y qué tráfico te envían.',
    ],
    en: [
      'PR, social and community',
      'The publications AI cites cover your category and leave you out.',
      'We rank sources by relevance. We might pitch original data to a reporter, prepare a product demo for creators or answer a technical question in a community where buyers already spend time.',
      'We track coverage, repeat citations and referral traffic from each source.',
    ],
  },
  {
    teams: ['tradbiz', 'os'],
    es: [
      'Pauta y conversión',
      'Todos preguntan cuánto cuesta cambiar de proveedor. Tu anuncio solo habla de funciones.',
      'Probamos un anuncio y una landing que explican el costo y el proceso de migración. Conectamos cada campaña al CRM para seguir la consulta hasta la reunión.',
      'Comparamos el costo por oportunidad calificada y la proporción de reuniones que sí se realizan.',
    ],
    en: [
      'Paid media and conversion',
      'Buyers ask what it costs to switch. Your ads only talk about features.',
      'We test an ad and landing page that explain the cost and steps of migrating. We connect each campaign to the CRM and follow the inquiry through to a meeting.',
      'We compare cost per qualified opportunity and the share of booked meetings that take place.',
    ],
  },
  {
    teams: ['onduty', 'os', 'selah'],
    es: [
      'Datos, CRM y agentes de IA',
      'Las consultas llegan, pero las mismas preguntas quedan sin respuesta.',
      'Cruzamos las dudas que aparecen en GEO con los correos y chats de tu equipo. OnDuty localiza conversaciones pendientes. Organizamos el seguimiento en Unbound OS y definimos en Selah qué puede responder un agente y qué requiere aprobación.',
      'Revisamos el tiempo de respuesta, los casos pendientes y las intervenciones humanas.',
    ],
    en: [
      'Analytics, CRM and AI agents',
      'You get inquiries, but the same questions keep going unanswered.',
      'We compare questions from GEO with team email and chat. OnDuty finds unanswered conversations. We organize follow-up in Unbound OS and use Selah to define what an agent can answer and what needs approval.',
      'We review response time, unresolved requests and human interventions.',
    ],
  },
  {
    teams: ['frontier', 'tradbiz'],
    es: [
      'Nuevos mercados y alianzas',
      'Un comprador en otro país te compara con marcas que ni siquiera tenías en el radar.',
      'Contrastamos ese mapa de competidores con entrevistas locales. Adaptamos la oferta, buscamos aliados con acceso a esos compradores y definimos un piloto antes de abrir un canal nuevo.',
      'Comparamos las oportunidades que trae cada aliado y cuánto cuesta captar un cliente en ese mercado.',
    ],
    en: [
      'Market entry and partnerships',
      'In another country, AI compares you with companies you’ve never heard of.',
      'We validate that competitor list with local interviews. We adapt the offer, identify partners who reach those buyers and design a pilot before investing in a new channel.',
      'We compare opportunities by partner and the cost of acquiring a customer in that market.',
    ],
  },
];

export const INFRASTRUCTURE: Record<VerticalKey, Record<Lang, string>> = {
  geo: {
    es: 'Compara las respuestas de la IA con el posicionamiento que buscas y prioriza qué cambiar.',
    en: 'Compare AI answers with the positioning you want and prioritize what to change.',
  },
  onduty: {
    es: 'Contrasta lo que dice el mercado con tus conversaciones, documentos y tareas pendientes.',
    en: 'Check what the market says against your conversations, documents and open tasks.',
  },
  selah: {
    es: 'Define qué puede hacer cada agente de IA y cuándo debe pedir autorización.',
    en: 'Define what each AI agent can do and when it needs to ask for permission.',
  },
  os: {
    es: 'Conecta campañas, contactos, citas y proyectos para seguir cada oportunidad.',
    en: 'Connect campaigns, contacts, bookings and projects to follow each opportunity.',
  },
  frontier: {
    es: 'Lanza y expande empresas de IA, fintech, Web3 y computación cuántica.',
    en: 'Launch and grow companies in AI, fintech, Web3 and quantum computing.',
  },
  tradbiz: {
    es: 'Trabaja con negocios establecidos en estrategia, captación, alianzas y automatización.',
    en: 'Grow an established business through strategy, acquisition, partnerships and automation.',
  },
};
