import type { RouteRecord } from 'vite-react-ssg';
import Layout from './Layout';
import VirtualCoffeePage from './pages/VirtualCoffeePage';
import WorkWithMePage from './pages/WorkWithMePage';
import AboutPage from './pages/AboutPage';
import GrowPage from './pages/GrowPage';
import GeoPage from './pages/GeoPage';
import LinksPage from './pages/LinksPage';
import ReportPage from './pages/ReportPage';
import KitPage from './pages/KitPage';
import KitIndexPage from './pages/KitIndexPage';
import AiFunnelPage from './pages/ai/AiFunnelPage';
import AiLibraryPage from './pages/ai/AiLibraryPage';
import AiResourcePage, { RESOURCE_SHELL_KEY } from './pages/ai/AiResourcePage';
import NotFoundPage from './pages/NotFoundPage';
import { PostType } from './types';
import { SECTIONS } from './data/siteConfig';
import { REPORTS, roomItems } from './data/reports';
import { kitPath, publishedKits } from './data/kits';
import { localePath, type Lang } from './lib/i18n';

// Every route below is prerendered to real HTML at build time. The dynamic
// /post/:slug route needs getStaticPaths so the generator knows which slugs
// exist; it reads the same posts array the page renders from, so the two can
// never drift.
//
// Every page exists twice, once per language (see lib/i18n.ts). The site's
// pages keep their URLs in English and gain a Spanish twin under /es; the AI
// funnel keeps its URLs in Spanish and gains an English twin under /en. The
// pages read their language from the URL, so each pair shares one component.

type Child = NonNullable<RouteRecord['children']>[number];

// The archive contains both languages and the full text of every article.
// Keep it off /links and /geo. Only the home and writing routes need it.
const homePage = async () => ({ Component: (await import('./pages/HomePage')).default });
const postList = (type: PostType) => async () => {
  const { default: PostListPage } = await import('./pages/PostListPage');
  return { Component: () => <PostListPage type={type} /> };
};

/** The site's own pages, in English at the root or in Spanish under /es. */
const sitePages = (lang: Lang): Child[] => {
  const p = (base: string) => localePath(base, lang).slice(1);
  return [
    { ...(lang === 'en' ? { index: true as const } : { path: p('/') }), lazy: homePage, entry: 'pages/HomePage.tsx' },

    // Unpublished sections are left out of the tree entirely rather than
    // rendered and hidden, so they are never prerendered, never enter the
    // sitemap, and 404 rather than serving an empty list. See SECTIONS.
    ...(SECTIONS.blog ? [{ path: p('/blog'), lazy: postList(PostType.BLOG) }] : []),
    ...(SECTIONS.research ? [{ path: p('/research'), lazy: postList(PostType.RESEARCH) }] : []),
    ...(SECTIONS.downloads ? [{ path: p('/leads'), lazy: postList(PostType.LEAD_MAGNET) }] : []),
    {
      path: p('/post/:slug'),
      lazy: async () => ({ Component: (await import('./pages/PostDetailPage')).default }),
      getStaticPaths: async () => {
        const { posts } = await import('./data/mockData');
        return posts.map(post => localePath(`/post/${post.slug}`, lang));
      },
    },
    { path: p('/virtual-coffee'), element: <VirtualCoffeePage /> },
    { path: p('/work-w-me'), element: <WorkWithMePage /> },
    // The entity home: who Daniel Forero is. /about and /es/sobre-mi.
    { path: p('/about'), element: <AboutPage /> },
    // Gated reports (2026-11-14): /d/<slug> and /es/d/<slug>, one per entry in
    // data/reports.ts. noindex, email gate, report loaded after it. See pages/ReportPage.tsx.
    {
      path: p('/d/:slug'),
      element: <ReportPage />,
      getStaticPaths: () => REPORTS.map((r) => localePath(`/d/${r.slug}`, lang)),
    },
    // A piece of a report room (2026-11-20): /d/<slug>/<key>, after the same gate.
    {
      path: p('/d/:slug/:item'),
      element: <ReportPage />,
      getStaticPaths: () => REPORTS.flatMap((r) => roomItems(r).map((i) => localePath(`/d/${r.slug}/${i.key}`, lang))),
    },
  ];
};

/**
 * The entry pages for the social feeds' other pillars (2026-09-24), written in
 * Spanish first: the growth diagnostic at /crecer (English /en/grow) and the
 * free GEO scan at /geo (English /en/geo). /ai and /work-w-me are the other two.
 */
const entryPages = (lang: Lang): Child[] => {
  const p = (base: string) => localePath(base, lang).slice(1);
  return [
    { path: p('/crecer'), element: <GrowPage /> },
    { path: p('/geo'), element: <GeoPage /> },
    // Daniel's public social profiles and projects (2026-12-27): /links and /en/links. See pages/LinksPage.tsx.
    { path: p('/links'), element: <LinksPage /> },
    // The kits of the faceless videos (2026-11-27): /kit and /en/kit list them, and each
    // kit is prerendered only in the languages it exists in. See pages/KitPage.tsx.
    { path: p('/kit'), element: <KitIndexPage /> },
    {
      path: p('/kit/:slug'),
      element: <KitPage />,
      getStaticPaths: () => publishedKits().filter((k) => k.title[lang]).map((k) => kitPath(k.slug, lang)),
    },
  ];
};

/** The AI funnel, in Spanish at /ai or in English under /en/ai. */
const aiPages = (lang: Lang): Child[] => {
  const p = (base: string) => localePath(base, lang).slice(1);
  return [
    { path: p('/ai'), element: <AiFunnelPage /> },
    { path: p('/ai/recursos'), element: <AiLibraryPage /> },
    // Keys are per visitor and unknown at build time, so the reader is
    // prerendered once under a placeholder segment and vercel.json rewrites
    // every /ai/recursos/:key (and /en/ai/recursos/:key) to that file. The page
    // reads the real key from the URL after hydration.
    {
      path: p('/ai/recursos/:key'),
      element: <AiResourcePage />,
      getStaticPaths: () => [localePath(`/ai/recursos/${RESOURCE_SHELL_KEY}`, lang)],
    },
  ];
};

export const routes: RouteRecord[] = [
  {
    path: '/',
    element: <Layout />,
    children: [
      ...sitePages('en'),
      ...sitePages('es'),
      ...entryPages('es'),
      ...entryPages('en'),
      ...(SECTIONS.ai ? [...aiPages('es'), ...aiPages('en')] : []),
      // Catch-all. The generator skips any path containing "*", so the wildcard
      // alone would prerender nothing; getStaticPaths names /404 explicitly,
      // which renders this element to dist/404.html, the file Vercel serves
      // for an unmatched path, and /es/404 for its Spanish twin. It also keeps
      // the same component on screen for client-side navigation to a dead link.
      {
        path: '*',
        element: <NotFoundPage />,
        getStaticPaths: () => ['/404', localePath('/404', 'es')],
      },
    ],
  },
];
