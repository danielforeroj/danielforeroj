# danielforeroj.com

Vite + React, prerendered to static HTML with vite-react-ssg, deployed on Vercel.

```
npm install
npm run dev         # local dev server
npm run typecheck   # tsc, no emit
npm run build       # prerender every route, then write dist/sitemap.xml and dist/llms.txt
```

## Two languages

Every page on the site exists in English and in Spanish. The language is the URL,
and the logic lives in `lib/i18n.ts`.

| Page | English | Spanish |
| --- | --- | --- |
| Home | `/` | `/es` |
| About (entity home) | `/about` | `/es/sobre-mi` |
| Blog index | `/blog` | `/es/blog` |
| Post | `/post/:slug` | `/es/post/:slug` |
| Work with me | `/work-w-me` | `/es/work-w-me` |
| Virtual Coffee | `/virtual-coffee` | `/es/virtual-coffee` |
| 404 | `/404` | `/es/404` |
| AI guide | `/en/ai` | `/ai` |
| AI library | `/en/ai/recursos` | `/ai/recursos` |
| AI resource | `/en/ai/recursos/:key` | `/ai/recursos/:key` |
| Growth diagnostic | `/en/grow` | `/crecer` |
| Unbound GEO plans | `/en/geo` | `/geo` |
| Social profiles and projects (noindex) | `/en/links` | `/links` |
| Gated report (noindex) | `/d/:slug` | `/es/d/:slug` |
| Video kit (noindex) | `/en/kit/:slug` | `/kit/:slug` |
| Kit list (noindex) | `/en/kit` | `/kit` |
| Conference contact page (private, noindex) | `/conferences-contact` | same URL, by browser language |

Every URL that existed before keeps working and keeps its language: the site was
written in English, so its translation lives under `/es`; the `/ai` guide was
written in Spanish, so its translation lives under `/en`. The unprefixed URL is
also the `x-default` hreflang. Tracking links such as `/ai?r=ig` are untouched,
and the language switcher carries the query string across, so the attribution
survives a switch. Old `?lang=en` links on the guide are redirected to `/en/ai`.

`/crecer` and `/about` are the pages whose translation has its own slug
(`/en/grow`, `/es/sobre-mi`);
`TRANSLATED_SLUG` in `lib/i18n.ts` (mirrored in `scripts/gen-sitemap.mjs`)
holds those exceptions. The Spanish-first pages are listed in `ES_FIRST` in both.

## Who Daniel Forero is (entity)

Several people are named Daniel Forero, so the site states who this one is the
same way everywhere. `data/entity.ts` is the single source: the descriptor
(homepage meta description and Person.description), the homepage titles, the
alternate names, `ENTITY_PROFILES` (the Person's `sameAs`, only confirmed main
profiles, kept apart from the homepage social links) and the company node,
whose `@id`s match the Organization nodes unboundoperators.com and
withunbound.com publish. The Person JSON-LD is on `/` and `/es`; the about page
carries it inside a `ProfilePage`, with `FAQPage` and `BreadcrumbList`. The
portrait is served at a stable URL, `public/daniel-forero.jpg`. llms.txt repeats
the profile list by hand (`scripts/gen-sitemap.mjs`), so change both together.

## Entry points for the social feeds

Each content pillar of the personal-brand feeds links to one page, always with
the attribution parameter (`?r=ig`, `?r=tk`, `?r=ig-<piece id>`...), read by
`attribution()` in `lib/ai/context.ts` exactly as the AI guide reads it:

| Pillar | Page | What it records |
| --- | --- | --- |
| P2 tech, AI, data | `/ai` | the AI guide funnel, `/api/ai/*` (unchanged) |
| P3 marketing, brand, comms | `/geo` | a direct link to checkout or to Daniel’s own calendar |
| P1 + P4 growth, sales, partnerships | `/crecer` | six answers, the lead, and the three-point readout it showed |
| P5 founders, and the English feeds | `/work-w-me` | the lead, stage and message |

The home page links the six growth examples in `data/growth.ts` to Unbound's
product and service catalog in `data/unbound.ts`. Refresh the six verticals
and client logos against unboundhq.io. With Unbound publishes individual
service pages in English. Growth Partners publishes subservices on the
localized family pages. The clinic figures and three original product
screens in `public/geo` come from Unbound GEO's /named campaign. The Linear
example and the external cases in GeoStory are separate from Unbound clients.

The free scan at `/intro#scan` opens the Unbound GEO scan dialog directly.
Use these short URLs in the social profiles.

- Instagram `https://danielforeroj.com/geo?r=ig`
- TikTok `https://danielforeroj.com/geo?r=tk`

On GEO only, the tracking code expands the reference to `ig-bio` or `tk-bio`
and supplies the platform name, social medium, `daniel_geo` campaign and
`profile` content. The address bar and language switch keep the short query.
Explicit UTMs take precedence. The plan catalog is in `data/geo.ts`. DIY goes straight to the selected Unbound GEO checkout.
Growth and Scale use the founder offer for twelve months on purchases before
2027-01-01 00:00 Eastern. Both managed options open Daniel’s individual GEO
strategy call in Unbound App. The six-question diagnostic remains at `/crecer`
and `/en/grow` for existing links.

`/links` and `/en/links` list Daniel's social profiles (Instagram, TikTok, YouTube,
LinkedIn, X, Threads) and, set apart, this site, `/geo` and unboundhq.io (2026-12-27).
Until then they showed the same GEO landing as `/geo`, so an old bio or message that sends
people to `/links` for the GEO plans should point to `/geo`. WhatsApp and Telegram never go
on this page: they are only on the private `/conferences-contact`. The links to the home
page and `/geo` carry the UTMs and `r` (`links` when the visit had none).

On profile visits to `/geo` and on `/links`, `links_view` and `links_click` go to dataLayer
(on `/links`, `entry` is the network in lowercase, `website`, `geo` or `unboundhq`). Map these events
in GTM for analytics. Check free reports and purchases at
`https://unboundgeo.com/admin/conversions` and booking attribution on Daniel’s
Unbound App calendar link activity. GEO normally retains the first tagged visit
for 30 days. Site forms also send page and UTM data to the App inbound inbox. Outbound links pass campaign tags and include the plan ID
in `utm_content`. Without an incoming `utm_source`, the source comes from
`r` or `src`, with `danielforeroj` as a fallback.

For local QA, use `npm run dev:mock` to exercise the forms without sending
a lead. Run `npx playwright install chromium` once, then `npm run build` and
`npm run check:funnel` for bilingual browser tests against the production
build with outbound requests intercepted. Use `npm run check:motion` to verify
the live canvas, pointer and touch response, brand gallery and reduced motion.
The nebula is drawn behind the portrait by `lib/nebula.ts`. Only link previews
use a still frame.
To refresh the social cards,
run `npm run og` against the current build and rebuild before deploying.

`/crecer` and `/work-w-me` post to unboundoperators.app `/api/contact`
with `site: "danielforeroj"` (`lib/lead.ts`). The AI guide's `/api/ai/identify`
cannot take them: it validates answers against the guide's own questionnaire and
emails a library access code. `/api/contact` stores the submission for human
triage with the absolute page URL and structured UTM fields. The message header
also carries the page, `r`, language, campaign and referrer for notifications.
Every form and gate asks the same endpoint for a proof (`GET`, `{ "t": ... }`) when it
becomes visible, through `useFormProof()` in `lib/formProof.ts`, and posts it back as
`t` only when it got a non-empty string. The server reads a proof younger than 3 seconds
as a bot, so the kit's automatic record of an already known reader sends none. If the GET
fails, the form submits as before without `t`.

What handles what:

- `lib/i18n.ts`: the URL scheme (`localePath`, `altHref`, `useLang`) and all the
  interface copy (nav, footer, page titles and descriptions, 404, and so on) in
  both languages.
- `data/profile.ts`: the homepage. `PROFILE` is English, `PROFILE_ES` is Spanish
  and reuses every name, URL and figure from `PROFILE`.
- `data/posts/*.ts`: one post per file, both languages in the same file.
- `lib/ai/copy.ts`: the AI guide's own interface copy. Its questions, screens and
  resources come from the API, already in both languages.
- `lib/SeoHead.tsx`: `<html lang>`, canonical, `hreflang` (en, es, x-default) and
  `og:locale` on every page, computed from the page's path.
- `components/Header.tsx`: the EN / ES switcher on every page.
- `routes.tsx`: registers every page once per language.
- `scripts/gen-sitemap.mjs`: lists both languages, each with its alternates.

To translate a new piece of interface text, add the key to both `en` and `es` in
`lib/i18n.ts`; the `es` object must have the same shape as `en` or it will not
typecheck.

## Adding a post

1. Copy `content/post-template.ts` to `data/posts/<slug>.ts`.
2. Fill in the English copy at the top level (`title`, `excerpt`,
   `metaDescription`, `content_md`, `tags`) and the Spanish copy under `es`. `es`
   is required, so a post without its translation fails `npm run typecheck`.
   The translation carries the same claims, figures and links as the English.
   Spanish is Latin American and addresses the reader as "tú".
3. `export default` the post and add it to the array in `data/posts/index.ts`.
4. `npm run typecheck && npm run build`. Both `/post/<slug>` and
   `/es/post/<slug>` are prerendered and added to the sitemap with no other
   wiring.

`metaDescription` is optional and should stay under 158 characters in each
language; without it the excerpt is used. Post bodies are Markdown-like:
headings, lists, quotes, emphasis and `http(s)` links.

## Gated reports (/d/:slug)

A report Daniel shares by link (2026-11-14, first one: `/d/viva`). One self-contained
HTML file per report in `content/d/<slug>.html` (inline CSS and SVG, no scripts, no
external requests), listed in `data/reports.ts`. The page is English at `/d/<slug>` and
has a Spanish interface at `/es/d/<slug>`; the report itself stays in its own language.
noindex (meta robots, and `X-Robots-Tag` in `vercel.json`), left out of the sitemap,
and GTM is not loaded on these paths.

- **Gate.** Email required, name optional, no code. The reader is recorded through
  `lib/lead.ts` (`/api/contact`, site `danielforeroj`, header
  `[danielforeroj.com/d/<slug>] report gate`), so they appear in the app's inbound
  triage like any other form. The browser remembers the reader for 96 hours from the
  moment they gave the email (`dfj_reader` in localStorage and in a first-party cookie,
  for in-app browsers that drop storage), on every browser they use, and does not ask
  again in that time, on that report or another.
- **Rendering.** The file is a separate lazily loaded chunk, fetched only after the
  gate, never in the prerendered HTML. It is drawn in a sandboxed `iframe srcdoc` (no
  scripts) at the height of its content, with the site's IBM Plex fonts injected, so
  its CSS and the site's never touch.
- **Room (2026-11-20).** A report with a `room` in `data/reports.ts` turns `/d/<slug>`
  into a hub after the gate, with a button per piece, and each piece gets its own page
  at `/d/<slug>/<key>`: the report (`kind: 'report'`), a slide deck (`kind: 'deck'`,
  `content/d/<file>.html`, slides are `.slide` sections, drawn in an `allow-scripts`
  frame that is not same-origin, with a bridge that reports the slide on screen) and a
  video (`kind: 'video'`, an unlisted YouTube id, embedded from youtube-nocookie.com
  through the IFrame API). A video with an empty `youtubeId` keeps its button; its page says the video is on its way.
  `/d/viva` is the first: report, full analysis (`content/d/viva-analysis.html`, a
  report piece with its own `file`), deck (`content/d/viva-deck.html`, 30 slides), video.
  Every page is a visit in the app's data room (room link `room.slug`): the hub on the
  room link, each piece on its document (`documentId`). The deck reports a page per
  slide, the video a page per 30 second segment of watched time plus play, pause, jump
  and end on the timeline. The gate posts with `notify: 'none'`: the app DMs Daniel
  alone on the hub open and on each piece opened, and the team group hears nothing.
  Read it in the app under Data rooms ("Viva at danielforeroj.com/d/viva", Analytics
  tab) or with `get_data_room_analytics`.
- **Visits.** `lib/visitTrack.ts` (it was `lib/reportTrack.ts`) posts to the Unbound app,
  `unboundoperators.app/d/<trackSlug>/external-track`: the gated email, open time,
  visible seconds, scroll marks (25, 50, 75, 100), the referring host and the `?r=` tag.
  They land on the app document whose email link is the report's `trackSlug`: read
  them in the app under Documents (the document "Viva report at
  danielforeroj.com/d/viva (reader visits)") or with the MCP tools
  `get_document_analytics`, `list_document_visitors`, `get_document_visit`.

New version of a report: replace `content/d/<slug>.html`, commit, push (Vercel builds
`main`). New report: the file, one entry in `data/reports.ts`, and a `trackSlug` from an
app HTML document plus an email-mode link (`create_html_document`, `create_document_link`).

## Video kits (/kit/:slug)

The kits the faceless videos promise (2026-11-27). Each video closes with "Comente PALABRA y le
mando el kit..." / "Comment WORD and I'll send you..."; the commenter gets the link by DM.
Spanish kits at `/kit/<slug>`, English at `/en/kit/<slug>` (`/kit` is Spanish-first); a kit in
one language redirects its other URL (`vercel.json`), so a typed `danielforeroj.com/kit/deck`
lands. CONTROL is the one kit in both languages. `/kit` lists them all.

- **Content.** `data/kits/<slug>.ts`, typed by `data/kits/types.ts`: sections of blocks the reader
  works with (checklists that keep their ticks, templates with a copy button, sheets that paste
  into Sheets or Excel with their formulas or download as CSV, calculators, a bad/good
  comparison). A kit is online when it is in `KITS` (`data/kits/index.ts`) and its file exists.
  Each kit file is its own chunk, loaded only on its page.
- **Rules.** `npm run check:kits` checks every kit: no em or en dashes, no exclamation marks,
  usted in Spanish, unique ids, calculators that compute, formulas inside the sheet. Run it
  before every push that touches a kit. Figures come only from the scripts' sources or
  `Evidencia de Daniel.md` (studio), cited in a code comment next to them.
- **Gate and capture.** The same gate as `/d` reports (`lib/reader.ts`, 96 hours, shared, so a
  reader of one kit or report opens the next without the form). On unlock, `/api/contact` with
  `notify: 'none'` and the header `[danielforeroj.com/kit/<slug>] kit del video`, then
  `r:`, `idioma:`, and lines `kit:`, `red:`, `video:`. A reader the browser already knew is
  recorded once per kit too.
- **Attribution.** unbound-os sends one link per word: `r=<net>-fd-<word>` (`ig-fd-medir`,
  `yt-fd-deck`); the app tells the videos apart from the comment thread it answered, and counts
  Instagram DM clicks on its own tracked link. `parseKitRef` also reads a per-video
  `<net>-fd-es01`. dataLayer: `kit_view`, `kit_unlock`, `kit_copy`, `kit_download`.

## Conference contact page (/conferences-contact)

The page behind the QR on Daniel's watch (2026-12-27). It is not a React route: the function
`api/conferences-contact.js` renders it, through a rewrite in `vercel.json`, so nothing it
guards is prerendered or bundled. It is not in the sitemap or llms.txt and loads no analytics.

- **Access.** `/conferences-contact?k=<key>` checks the key, sets a signed cookie for 72 hours and
  redirects to the clean URL. Without a valid cookie there is a password form, and the password
  sets the same cookie. The expiry is inside the signature and checked on the server. A visit does
  not extend it; a new scan or the password starts a new 72 hours.
- **Settings**, in Vercel only, never in git. A change needs a redeploy.

  | Variable | What it is |
  | --- | --- |
  | `CONTACT_COOKIE_SECRET` | random, 32 characters or more. Changing it closes the page on every device |
  | `CONTACT_QR_KEY` | random, letters and digits, 16 characters or more. Changing it retires the old QR, not the open devices |
  | `CONTACT_PASSWORD` | 8 characters or more. Longer is safer, see the limits |
  | `CONTACT_WHATSAPP_NUMBER` | with country code. Without it the WhatsApp button is hidden |

  If one of the first three is missing or too short, the page answers 503 to everyone and the
  function log names the variable.
- **Limits.** Whoever has the QR link can open the page, so a forwarded or photographed QR works
  until the key changes, and scanning again renews the 72 hours. Password guesses are limited to 10
  per address every 15 minutes, counted in the memory of each running function: it slows one
  person down, not many addresses at once.
- **Bots.** The password form has an off-screen honeypot (`company_fax`) and the time it was
  rendered, signed with `CONTACT_COOKIE_SECRET`. A post that fills the honeypot, lacks a valid
  stamp or comes under 3 seconds after the render gets the redirect a right password gets,
  without the cookie, and one `console.warn` line with the reason. It still counts as an attempt.
- **Files.** `lib/contact/handler.js` (access), `lib/contact/page.js` (copy, links, styles; server
  only, never import it from the site), `scripts/contact-assets.mjs` (fonts and the nebula script,
  part of the build; `--images` redraws the two images in `public/contact`).
- **Check.** `npm run build`, then `npm run check:contact`. `npm run check:contact -- --serve` opens
  it locally with test values. `npm run dev` does not serve this page.
