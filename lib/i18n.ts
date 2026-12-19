// The site in two languages.
//
// URL scheme: every page keeps the URL it already had, in the language it was
// first written in, and its translation lives under a language prefix.
//
//   English first (the whole site)   /blog         ->  Spanish at /es/blog
//                                     /             ->  Spanish at /es
//   Spanish first (the AI funnel)     /ai           ->  English at /en/ai
//                                     /ai/recursos  ->  English at /en/ai/recursos
//
// So no link that is already out there changes: /post/:slug, the /ai?r=ig bio
// links, the canonical of every page. The unprefixed URL is also the x-default
// hreflang, because it is the one that existed first and the one people share.

import React from 'react';
import { useLocation } from 'react-router-dom';
import { campaignSearch } from './social';

export type Lang = 'en' | 'es';

export const LANGS: Lang[] = ['en', 'es'];

/** BCP 47 for <html lang>, hreflang, and Intl date formatting. */
export const LOCALE: Record<Lang, string> = { en: 'en-US', es: 'es-CO' };

/** Open Graph wants underscores. es_LA is the Latin American Spanish locale Facebook reads. */
export const OG_LOCALE: Record<Lang, string> = { en: 'en_US', es: 'es_LA' };

// Pages written in Spanish first: the AI funnel and the two entry points built
// for the Spanish social feeds (2026-09-24), the growth diagnostic and the GEO
// scan. Their unprefixed URL is Spanish and their translation lives under /en.
// /kit (2026-11-27): the kits of the faceless videos, Spanish at /kit/<slug>, English at /en/kit/<slug>.
const ES_FIRST = ['/ai', '/crecer', '/geo', '/links', '/kit'];
const isEsFirst = (base: string) => ES_FIRST.some((b) => base === b || base.startsWith(`${b}/`));

// A page whose translation has its own slug instead of the same slug under a
// prefix. /crecer reads as nothing to an English speaker, so its twin is
// /en/grow. Keys are the unprefixed (native) path.
// The about page is the other way round: English at /about, Spanish at
// /es/sobre-mi, because "sobre mi" is what a Spanish speaker searches for.
const TRANSLATED_SLUG: Record<string, Partial<Record<Lang, string>>> = {
  '/crecer': { en: '/grow' },
  '/about': { es: '/sobre-mi' },
};
const FROM_TRANSLATED_SLUG: Record<string, string> = Object.fromEntries(
  Object.entries(TRANSLATED_SLUG).flatMap(([base, slugs]) => Object.values(slugs).map((slug) => [slug, base])),
);

/** The language a page's unprefixed URL is in. */
export const nativeLang = (base: string): Lang => (isEsFirst(base) ? 'es' : 'en');

const PREFIX = /^\/(en|es)(?=\/|$)/;

/** The language a pathname is in: its prefix if it has one, otherwise the page's native language. */
export function langOfPath(pathname: string): Lang {
  const m = pathname.match(PREFIX);
  return m ? (m[1] as Lang) : nativeLang(pathname);
}

/** The pathname with any language prefix removed. "/es" -> "/", "/en/ai" -> "/ai". */
export function basePath(pathname: string): string {
  const stripped = pathname.replace(PREFIX, '');
  if (stripped === '') return '/';
  // "/en/grow" -> "/crecer". Only a prefixed path can carry a translated slug.
  return stripped !== pathname ? (FROM_TRANSLATED_SLUG[stripped] ?? stripped) : stripped;
}

/** The URL of a page (given by its unprefixed path) in a language. */
export function localePath(base: string, lang: Lang): string {
  if (lang === nativeLang(base)) return base;
  const slug = TRANSLATED_SLUG[base]?.[lang] ?? base;
  return `/${lang}${slug === '/' ? '' : slug}`;
}

export const otherLang = (lang: Lang): Lang => (lang === 'en' ? 'es' : 'en');

/** The same page in the other language. */
export function altPath(pathname: string): string {
  return localePath(basePath(pathname), otherLang(langOfPath(pathname)));
}

/**
 * The href of this page in the other language, query string and hash kept, so
 * an /ai?r=ig attribution survives a switch. ?lang= is dropped: it is how the
 * funnel used to pick a language, and the URL decides now.
 */
export function altHref(pathname: string, search = '', hash = ''): string {
  const params = new URLSearchParams(search);
  params.delete('lang');
  const query = params.toString();
  return `${altPath(pathname)}${query ? `?${query}` : ''}${hash}`;
}

/** The language of the current route. Works in the prerender, which has a location too. */
export function useLang(): Lang {
  return langOfPath(useLocation().pathname);
}

// The static HTML never includes the visitor's query or fragment. React 18
// leaves a mismatched href untouched during hydration, including on long press.
// Render the static href first, then let the router supply the actual URL.
const subscribe = () => () => {};
export function useLinkLocation() {
  const { pathname, search, hash } = useLocation();
  const hydrated = React.useSyncExternalStore(subscribe, () => true, () => false);
  const query = hydrated ? search : '';
  return {
    pathname, search: query, hash: hydrated ? hash : '', hydrated,
    tracking: campaignSearch(basePath(pathname), query),
  };
}

/** A path builder bound to the current language: lp('/blog') is /blog or /es/blog. */
export function useLocalePath(): (base: string) => string {
  const lang = useLang();
  return React.useCallback((base: string) => localePath(base, lang), [lang]);
}

export const formatDate = (iso: string, lang: Lang, month: 'short' | 'long' = 'short') =>
  new Date(iso).toLocaleDateString(LOCALE[lang], { year: 'numeric', month, day: 'numeric' });

// ---------------------------------------------------------------------------
// Site chrome and page copy. Post bodies live with each post (data/posts), the
// homepage with the profile (data/profile.ts), the AI funnel in lib/ai/copy.ts.
// ---------------------------------------------------------------------------

const UI = {
  en: {
    skipToContent: 'Skip to main content',
    homeAria: 'Daniel Forero home',
    primaryNav: 'Primary navigation',
    openMenu: 'Open main menu',
    menu: 'Menu',
    close: 'Close',
    nav: { services: 'Services', geo: 'Unbound GEO', index: 'Home', about: 'About', writing: 'Writing', research: 'Research', downloads: 'Downloads', work: 'Work with me', resources: 'Free tools' },
    langSwitchLabel: 'Language',
    langSwitchTo: 'Leer en español',
    home: {
      introAria: 'Introduction',
      portraitAlt: 'Daniel Forero, co-founder of Unbound Operators',
      more: 'About me',
      toolsTitle: 'Free tools',
      writingTitle: 'Latest writing',
      allWriting: 'All articles',
      contact: 'Let’s work together.',
      email: 'Email me',
    },

    list: {
      titles: { blog: 'Blog', research: 'Research', lead_magnet: 'Downloads' },
      // On-page standfirsts. Rendered under the h1; not used as meta.
      standfirst: {
        blog: 'Notes on positioning, building products and working with AI.',
        research: 'Frameworks, experiments, and market notes for teams building in emerging categories.',
        lead_magnet: 'Templates, checklists, and practical artifacts built to move work forward.',
      },
      // Search-surface descriptions, 120-158 characters. Each is the standfirst
      // plus one clause naming the author and the sectors, both of which the
      // page and data/profile.ts already state.
      meta: {
        blog: 'Daniel Forero writes about positioning, launching products and using AI in day-to-day work, with examples from his experience building Unbound.',
        research:
          'Frameworks, experiments, and market notes for teams building in emerging categories. Daniel Forero on AI, Web3, quantum, and fintech.',
        lead_magnet:
          "Templates, checklists, and practical artifacts built to move work forward. Downloads from Daniel Forero's operator and GTM library.",
      },
      download: 'Download',
      read: 'Read',
      empty: 'No posts found in this category.',
      collectionIndex: (section: string) => `${section} index`,
    },

    post: {
      back: 'Back to library',
      published: 'Published',
      download: 'Download',
      notFoundTitle: 'Post not found',
      notFoundBody: 'The post you are looking for does not exist.',
    },

    crumbs: { home: 'Home', blog: 'Blog' },

    notFound: {
      title: 'Page not found',
      heading: 'Page not found',
      body: 'That page does not exist. It may have moved, or the link that brought you here may be wrong.',
      home: 'Go back home',
    },

    coffee: {
      title: 'Virtual Coffee',
      description:
        'Book a virtual coffee with Daniel Forero: a focused conversation for ideas, intros, operator notes, or where AI and Web3 are headed next.',
      standfirst: 'A focused conversation for ideas, intros, operator notes, or where AI and Web3 are headed next.',
      open: 'Open',
      iframeTitle: 'Book a virtual coffee with Daniel Forero',
    },

    work: {
      title: 'Work with me',
      description: 'Work with Daniel Forero on a growth strategy grounded in GEO data, brand positioning and the messages that help buyers choose you.',
      standfirst: 'I read these myself. Give me enough detail to see where I can help.',
      helpsKicker: 'What to include',
      helps: [
        'What you sell and who buys it.',
        'What you wish people understood about your product.',
        'What you’ve tried and what happened.',
      ],
      mailSubject: 'Work with me',
      phrase: 'Where could you use a hand?',
      credential: 'I use GEO data to find out how buyers discover your brand, then work with your team on positioning, messaging and growth.',
      formTitle: 'Tell me about your business',
      stageLabel: 'Stage',
      stages: [
        ['pre-seed', 'Pre-seed'],
        ['seed', 'Seed'],
        ['series-a', 'Series A'],
        ['series-b', 'Series B'],
        ['bootstrapped', 'Bootstrapped, with revenue'],
        ['established', 'Established business'],
        ['other', 'Other'],
      ] as [string, string][],
      messageLabel: 'What would you like to change?',
      messagePlaceholder: 'What do you offer? How do buyers or AI assistants describe it today?',
      submit: 'Send',
      sentTitle: 'Got it.',
      sentBody: 'Thanks for telling me what you’re working on. If you’d like to talk it through, you can book a call with me.',
      book: 'Book a call',
      orEmail: 'Prefer email?',
    },

    lead: {
      name: 'Name',
      email: 'Email',
      company: 'Company',
      website: 'Company website',
      optional: '(optional)',
      required: 'This field is required',
      invalidEmail: 'Check the email',
      errorGeneric: 'Something went wrong. Try again in a moment.',
      errorRateLimit: 'Too many attempts in a row. Wait a few minutes and try again.',
    },

    // The email gate of a report at /d/<slug> (pages/ReportPage.tsx). The
    // report itself stays in the language it was written in.
    report: {
      byline: 'A report by Daniel Forero',
      gateTitle: 'Enter your email to read it',
      gateBody: 'One step, asked once on this browser. No code to confirm and no newsletter.',
      submit: 'Read the report',
      loading: 'Loading the report.',
      loadError: 'The report did not load. Refresh the page to try again.',
      readingAs: 'Reading as {email}.',
      change: 'Use another email',
      inLanguage: 'The report is in Spanish.',
      frameTitle: 'Report',
      notFoundTitle: 'This report is not available',
      // A report room (2026-11-20): the hub at /d/<slug> and a page per piece.
      submitRoom: 'Continue',
      loadingPiece: 'Loading.',
      loadErrorPiece: 'This did not load. Refresh the page to try again.',
      back: 'All the materials',
      deck: {
        prev: 'Previous slide',
        next: 'Next slide',
        slideOf: (n: number, total: number) => `${n} / ${total}`,
        fullscreen: 'Full screen',
        exitFullscreen: 'Exit full screen',
        rotate: 'On a phone, turn it sideways and use full screen to read the slides larger.',
        frameTitle: 'Presentation',
      },
      video: {
        loadError: 'The video did not load. Refresh the page to try again.',
        soon: 'The video will be here shortly. The link stays the same, so come back to this page.',
      },
    },

    grow: {
      title: 'Growth diagnostic',
      seoTitle: 'Free growth diagnostic for founders',
      description: 'Answer six questions about your business. Get a free plan with a metric to track, a test to run today and a date to check the results.',
      introTitle: 'What’s holding',
      accent: 'sales back?',
      introBody: 'Get a three-step plan based on your answers. See what to measure, what to try today and when to check the results.',
      start: 'Get my free diagnostic',
      detail: '6 questions · 2 minutes',
      sample: 'Sample diagnosis',
      scenario: '“People ask for a quote, then go quiet.”',
      labels: ['What to measure', 'What to try today', 'Who checks back and when'],
      next: 'Continue',
      back: 'Back',
      step: (n: number, total: number) => `Question ${n} of ${total}`,
      pickOne: 'Choose one to continue',
      pickMany: 'Choose all that apply',
      contactTitle: 'Your plan is ready.',
      contactBody: 'Enter your name and email to see it here. I may follow up about your answers.',
      optional: 'Add company details (optional)',
      submit: 'See my plan',
      sending: 'Opening your plan…',
      resultTitle: 'Your next three steps',
      book: 'Discuss my plan with Daniel',
      bookNote: 'Bring your questions. I’ll have your answers.',
      restart: 'Start over',
      faq: 'Before you start',
      questions: [
        ['Who is this for?', 'Founders and teams that already sell a product or service and want to know what to fix first.'],
        ['What do I get?', 'You’ll see three recommendations based on your answers. You can try them on your own, without booking a call.'],
        ['What does it cost?', 'It’s free. At the end I ask for your name and email so I can follow up about your business.'],
      ],
    },

  },

  es: {
    skipToContent: 'Saltar al contenido principal',
    homeAria: 'Inicio de Daniel Forero',
    primaryNav: 'Navegación principal',
    openMenu: 'Abrir el menú principal',
    menu: 'Menú',
    close: 'Cerrar',
    nav: { services: 'Servicios', geo: 'Unbound GEO', index: 'Inicio', about: 'Sobre mí', writing: 'Artículos', research: 'Investigación', downloads: 'Descargas', work: 'Trabaja conmigo', resources: 'Recursos gratis' },
    langSwitchLabel: 'Idioma',
    langSwitchTo: 'Read in English',
    home: {
      introAria: 'Introducción',
      portraitAlt: 'Daniel Forero, cofundador de Unbound Operators',
      more: 'Sobre mí',
      toolsTitle: 'Recursos gratis',
      writingTitle: 'Últimos artículos',
      allWriting: 'Todos los artículos',
      contact: 'Trabajemos juntos.',
      email: 'Escríbeme',
    },

    list: {
      titles: { blog: 'Blog', research: 'Investigación', lead_magnet: 'Descargas' },
      standfirst: {
        blog: 'Lo que aprendo sobre posicionamiento, producto e inteligencia artificial.',
        research: 'Marcos, experimentos y notas de mercado para equipos que construyen en categorías emergentes.',
        lead_magnet: 'Plantillas, checklists y material práctico hecho para que el trabajo avance.',
      },
      meta: {
        blog: 'Daniel Forero escribe sobre posicionamiento, lanzamiento de productos y uso de la IA en el trabajo diario, con ejemplos de su experiencia en Unbound.',
        research:
          'Marcos, experimentos y notas de mercado para equipos en categorías emergentes. Daniel Forero sobre AI, Web3, cuántica y fintech.',
        lead_magnet:
          'Plantillas, checklists y material práctico hecho para que el trabajo avance. Descargas de la biblioteca de GTM de Daniel Forero.',
      },
      download: 'Descarga',
      read: 'Leer',
      empty: 'No hay publicaciones en esta categoría.',
      collectionIndex: (section: string) => `Índice de ${section}`,
    },

    post: {
      back: 'Volver a la biblioteca',
      published: 'Publicado el',
      download: 'Descargar',
      notFoundTitle: 'Publicación no encontrada',
      notFoundBody: 'La publicación que buscas no existe.',
    },

    crumbs: { home: 'Inicio', blog: 'Blog' },

    notFound: {
      title: 'Página no encontrada',
      heading: 'Página no encontrada',
      body: 'Esa página no existe. Puede que se haya movido, o que el enlace que te trajo aquí esté mal.',
      home: 'Volver al inicio',
    },

    coffee: {
      title: 'Virtual Coffee',
      description:
        'Agenda un virtual coffee con Daniel Forero: una conversación enfocada para ideas, intros, notas de operación o hacia dónde van AI y Web3.',
      standfirst: 'Una conversación enfocada para ideas, intros, notas de operación o hacia dónde van AI y Web3.',
      open: 'Abrir',
      iframeTitle: 'Agenda un virtual coffee con Daniel Forero',
    },

    work: {
      title: 'Trabaja conmigo',
      description: 'Trabaja con Daniel Forero en una estrategia de growth basada en datos de GEO, posicionamiento de marca y mensajes que ayuden a tus clientes a elegirte.',
      standfirst: 'Yo mismo leo los mensajes. Cuéntame lo suficiente para entender dónde puedo ayudarte.',
      helpsKicker: 'Qué incluir',
      helps: [
        'Qué vendes y quién te compra.',
        'Qué te gustaría que se entendiera mejor de tu producto.',
        'Qué has probado y cómo te fue.',
      ],
      mailSubject: 'Trabajar contigo',
      phrase: '¿En qué te puedo ayudar?',
      credential: 'Uso datos de GEO para entender cómo descubren tu marca. Con tu equipo trabajo en el posicionamiento, el mensaje y los canales de crecimiento.',
      formTitle: 'Cuéntame de tu negocio',
      stageLabel: 'Etapa',
      stages: [
        ['pre-seed', 'Pre-seed'],
        ['seed', 'Seed'],
        ['series-a', 'Serie A'],
        ['series-b', 'Serie B'],
        ['bootstrapped', 'Sin inversión, con ingresos'],
        ['established', 'Empresa establecida'],
        ['other', 'Otra'],
      ] as [string, string][],
      messageLabel: '¿Qué te gustaría cambiar?',
      messagePlaceholder: '¿Qué ofreces? ¿Cómo lo describen hoy tus clientes o los asistentes de IA?',
      submit: 'Enviar',
      sentTitle: 'Recibido.',
      sentBody: 'Gracias por contarme en qué estás trabajando. Si prefieres hablarlo, puedes agendar una llamada conmigo.',
      book: 'Agenda una llamada',
      orEmail: '¿Prefieres escribir por email?',
    },

    lead: {
      name: 'Nombre',
      email: 'Email',
      company: 'Empresa',
      website: 'Sitio web de la empresa',
      optional: '(opcional)',
      required: 'Este campo es obligatorio',
      invalidEmail: 'Revisa el email',
      errorGeneric: 'Algo no salió bien. Inténtalo de nuevo en un momento.',
      errorRateLimit: 'Demasiados intentos seguidos. Espera unos minutos y vuelve a intentarlo.',
    },

    report: {
      byline: 'Un informe de Daniel Forero',
      gateTitle: 'Escribe tu email para leerlo',
      gateBody: 'Un solo paso, y solo una vez en este navegador. Sin códigos de confirmación y sin boletines.',
      submit: 'Leer el informe',
      loading: 'Cargando el informe.',
      loadError: 'El informe no cargó. Recarga la página para intentarlo de nuevo.',
      readingAs: 'Leyendo como {email}.',
      change: 'Usar otro email',
      inLanguage: 'El informe está en inglés.',
      frameTitle: 'Informe',
      notFoundTitle: 'Este informe no está disponible',
      submitRoom: 'Continuar',
      loadingPiece: 'Cargando.',
      loadErrorPiece: 'Esto no cargó. Recarga la página para intentarlo de nuevo.',
      back: 'Todos los materiales',
      deck: {
        prev: 'Slide anterior',
        next: 'Slide siguiente',
        slideOf: (n: number, total: number) => `${n} / ${total}`,
        fullscreen: 'Pantalla completa',
        exitFullscreen: 'Salir de pantalla completa',
        rotate: 'En el celular, gíralo de lado y usa pantalla completa para leer los slides más grandes.',
        frameTitle: 'Presentación',
      },
      video: {
        loadError: 'El video no cargó. Recarga la página para intentarlo de nuevo.',
        soon: 'El video estará aquí muy pronto. El link es el mismo, así que vuelve a esta página.',
      },
    },

    grow: {
      title: 'Diagnóstico de crecimiento',
      seoTitle: 'Diagnóstico de crecimiento gratis',
      description: 'Responde seis preguntas sobre tu empresa. Recibe un plan gratis con una métrica, una prueba para hoy y una fecha para revisar cómo te fue.',
      introTitle: '¿Qué frena',
      accent: 'tus ventas?',
      introBody: 'Recibe un plan de tres pasos según tus respuestas. Verás qué medir, qué probar hoy y cuándo revisar si funcionó.',
      start: 'Hacer el diagnóstico gratis',
      detail: '6 preguntas · 2 minutos',
      sample: 'Ejemplo de diagnóstico',
      scenario: '“Me piden una cotización y después no contestan.”',
      labels: ['Qué medir', 'Qué probar hoy', 'Quién lo revisa y cuándo'],
      next: 'Continuar',
      back: 'Atrás',
      step: (n: number, total: number) => `Pregunta ${n} de ${total}`,
      pickOne: 'Elige una opción para continuar',
      pickMany: 'Elige todas las que apliquen',
      contactTitle: 'Tu plan está listo.',
      contactBody: 'Escribe tu nombre y correo para verlo aquí. Puede que te escriba para conversar sobre tus respuestas.',
      optional: 'Agregar datos de la empresa (opcional)',
      submit: 'Ver mi plan',
      sending: 'Abriendo tu plan…',
      resultTitle: 'Tus próximos tres pasos',
      book: 'Revisar mi plan con Daniel',
      bookNote: 'Trae tus preguntas. Yo ya tendré tus respuestas.',
      restart: 'Volver a empezar',
      faq: 'Antes de empezar',
      questions: [
        ['¿Para quién es?', 'Para fundadores y equipos que ya venden un producto o servicio y quieren decidir qué mejorar primero.'],
        ['¿Qué recibo?', 'Vas a ver tres recomendaciones basadas en tus respuestas. Puedes ponerlas en práctica por tu cuenta, sin agendar una llamada.'],
        ['¿Cuánto cuesta?', 'Es gratis. Al final te pido tu nombre y correo para poder escribirte sobre tu negocio.'],
      ],
    },

  },
};

export type Ui = (typeof UI)['en'];

export const ui = (lang: Lang): Ui => UI[lang] as Ui;

export const useUi = (): Ui => ui(useLang());
