import { useState } from 'react';
import { Link } from 'react-router-dom';
import { localePath, useLang } from '../lib/i18n';
import { Arrow } from './Artwork';
import '../geo-story.css';

// Unbound GEO's own Nov 24 clinic scan, published at /named and /te-nombra.
// The directory count is citations, not the number of times the clinic was named.
export function ClinicProof({ scan, onScan }: { scan: string; onScan: () => void }) {
  const es = useLang() === 'es';
  return (
    <section className="clinic">
      <div className="frame clinic__layout">
        <div>
          <h2>{es ? '2.194 reseñas.' : '2,194 reviews.'} <span>{es ? 'Una mención.' : 'One mention.'}</span></h2>
          <p>{es
            ? 'Una clínica dental de Miami tenía más de dos mil reseñas en Google. Le pedimos a ChatGPT que recomendara un dentista en la zona. La clínica apareció en una de 25 respuestas.'
            : 'We asked ChatGPT which Miami dentist to visit. A clinic with 2,194 Google reviews came up in just one of 25 answers.'}</p>
          <p>{es
            ? 'En ese análisis, ChatGPT citó 17 veces un directorio y ni una vez Google Maps. Yo empezaría por revisar qué dice ese directorio sobre la clínica.'
            : 'In that scan, ChatGPT cited a ranking directory 17 times and Google Maps zero times. I’d start by checking what that directory says about the clinic.'}</p>
          <a className="text-link" href={scan} onClick={onScan}>
            {es ? 'Analizar mi marca gratis' : 'Scan my brand for free'} <Arrow direction="up" />
          </a>
        </div>
        <figure>
          <div className="clinic__score">
            <div aria-hidden="true" className="clinic__dots">
              {Array.from({ length: 25 }, (_, i) => <i key={i} />)}
            </div>
            <div>
              <strong>1<span>/25</span></strong>
              <p>{es ? 'respuestas con mención' : 'answers naming the clinic'}</p>
            </div>
          </div>
          <figcaption>
            <a href={es ? 'https://unboundgeo.com/te-nombra#named-proof' : 'https://unboundgeo.com/named#named-proof'}
              target="_blank" rel="noopener noreferrer">
              {es ? 'Análisis de Unbound GEO, EE. UU., 24 nov 2026' : 'Unbound GEO scan, US, Nov 24, 2026'} <Arrow direction="up" />
            </a>
          </figcaption>
        </figure>
      </div>
    </section>
  );
}

const views = [
  {
    shot: 'quien-nombra',
    es: ['Mide', '¿A quién recomienda?', 'En 697 respuestas, los asistentes nombraron a Jira 651 veces y a Linear 489. Una misma respuesta puede incluir a las dos marcas.'],
    en: ['Measure', 'Who gets recommended?', 'Across 697 answers, AI assistants named Jira 651 times and Linear 489 times. Both brands can appear in the same answer.'],
    rows: [['Jira', 651], ['Linear', 489]],
    total: 697,
  },
  {
    shot: 'paginas',
    es: ['Explica', '¿Qué fuentes cita?', 'En 142 respuestas los modelos citaron a The Digital Project Manager. Esa publicación apareció más que el propio sitio de Linear.'],
    en: ['Explain', 'Which sources get cited?', 'The Digital Project Manager was cited in 142 answers. That publication came up more often than Linear’s own website.'],
    rows: [['reddit.com', 210], ['thedigitalprojectmanager.com', 142], ['linear.app', 116]],
    total: 210,
  },
  {
    shot: 'tarea',
    es: ['Ejecuta', '¿Qué cambio harías primero?', 'El informe propone trabajar para que ese medio incluya a Linear. Yo prepararía una demo con un caso de uso concreto y se la enviaría al editor. Después repetiría las preguntas para medir qué cambió.'],
    en: ['Act', 'What would you do first?', 'The report flags that publication as a priority for Linear. I’d send the editor a demo built around a specific use case, then rerun the questions to see what changed.'],
  },
] as const;

export function GeoDemo() {
  const lang = useLang();
  const es = lang === 'es';
  const [step, setStep] = useState(0);
  const view = views[step];
  const [, title, description] = view[lang];

  return (
    <section className="geo-demo frame">
      <div>
        <h2>{es ? 'De la pregunta' : 'From a question'} <span>{es ? 'a la acción.' : 'to a decision.'}</span></h2>
        <p>{es
          ? 'Unbound GEO compara las respuestas de la IA con los resultados de Google, las señales de tu sitio y tu actividad en redes. Así ves dónde gana terreno otra marca.'
          : 'Unbound GEO compares AI answers with Google results, signals from your site and social activity. See where a competitor has an edge.'}</p>
        <p className="geo-demo__note">{es
          ? 'Explora el informe público de ejemplo sobre Linear. Linear no es cliente de Unbound.'
          : 'Explore the public sample report on Linear. Linear is not an Unbound client.'}</p>
      </div>
      <div className="geo-demo__report">
        <div className="geo-demo__steps" role="group" aria-label={es ? 'Explora el informe' : 'Explore the report'}>
          {views.map((v, i) => (
            <button key={v.shot} aria-pressed={i === step} onClick={() => setStep(i)}>
              {v[lang][0]}
            </button>
          ))}
        </div>
        <div aria-live="polite" aria-atomic="true">
          <div className="geo-demo__view" key={view.shot}>
            <h3>{title}</h3>
            {'rows' in view && (
              <dl>
                {view.rows.map(([name, count]) => (
                  <div key={name}>
                    <dt>{name}</dt><dd>{count}</dd>
                    <div aria-hidden="true"><i style={{ width: (100 * count / view.total) + '%' }} /></div>
                  </div>
                ))}
              </dl>
            )}
            {view.shot === 'tarea' && (
              <div className="geo-demo__pitch">Linear <Arrow /> The Digital Project Manager</div>
            )}
            <p>{description}</p>
            <a className="text-link" href={'/geo/ui-' + view.shot + '.webp'} target="_blank" rel="noopener noreferrer">
              {es ? 'Ver captura original' : 'See original screenshot'} <Arrow direction="up" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export function BuyerEvidence() {
  const es = useLang() === 'es';
  return (
    <section className="buyer-proof">
      <div className="frame">
        <div>
          <h2>{es ? '¿Qué pasa después de la recomendación?' : 'What happens after a recommendation?'}</h2>
          <p>{es ? 'Dos ejemplos publicados por otros equipos.' : 'Two examples reported by other teams.'}</p>
        </div>
        <div>
          <strong>10{es && ' '}%</strong>
          <p>{es
            ? 'de los registros de Webflow venía de personas que descubrieron el producto a través de la IA, según su vicepresidente de growth en 2025.'
            : 'of Webflow signups came from people who discovered the product through AI, according to its VP of Growth in 2025.'}</p>
          <a className="text-link" href="https://www.growthunhinged.com/p/traffic-is-no-longer-reliable" target="_blank" rel="noopener noreferrer">Growth Unhinged <Arrow direction="up" /></a>
        </div>
        <div>
          <strong>+276{es && ' '}%</strong>
          <p>{es
            ? 'fue el crecimiento interanual de las ventas de Cottonique atribuidas a la IA. En el mismo período, las ventas totales crecieron un 52 %.'
            : 'year-over-year growth in Cottonique’s AI-referred sales. Total sales grew 52% over the same period.'}</p>
          <a className="text-link" href="https://www.shopify.com/news/agentic-holiday-2026" target="_blank" rel="noopener noreferrer">Shopify <Arrow direction="up" /></a>
        </div>
      </div>
    </section>
  );
}

const questions = {
  es: [
    ['¿Qué es GEO y cómo se relaciona con SEO?', 'El SEO trabaja tu posición en los buscadores. GEO estudia cómo te describen y recomiendan los modelos de IA. Una página puede aparecer en Google y quedar fuera de una respuesta de ChatGPT. Por eso medimos ambas cosas.'],
    ['¿Puedo empezar gratis?', 'Sí. El primer escaneo de Unbound GEO es gratis y no requiere tarjeta. Si quieres comparar competidores y seguir los cambios semana a semana, elige un plan.'],
    ['¿Qué plan me conviene?', 'Local cubre un grupo pequeño de preguntas. Starter amplía el catálogo y los competidores. Elige Growth o Scale si quieres escribir tus propias preguntas. Si necesitas que ejecutemos los cambios, agenda una llamada conmigo.'],
    ['¿Qué hacemos en la llamada?', 'En 30 minutos revisamos tu negocio, el mercado que buscas y qué preguntas hacen tus clientes. Acordamos qué haría el equipo de Unbound y qué quedaría de tu lado.'],
    ['¿Cuándo voy a aparecer en las respuestas?', 'Cada modelo decide qué citar en cada consulta. Nadie puede asegurar una mención o una fecha. Repetimos las preguntas y comparamos menciones, fuentes y competidores para saber qué cambió.'],
    ['¿Los planes incluyen otros servicios de growth?', 'El alcance de cada plan es el que ves aquí. Si detectamos que conviene cambiar tu posicionamiento, abrir un canal de pauta o automatizar el seguimiento, lo evaluamos contigo como un proyecto aparte.'],
  ],
  en: [
    ['How do GEO and SEO work together?', 'SEO addresses where you rank in search results. GEO looks at how AI models describe and recommend you. A page can rank on Google and still be absent from a ChatGPT answer. We measure both.'],
    ['Can I start for free?', 'Yes. The first Unbound GEO scan is free and requires no credit card. Choose a plan to compare competitors and follow changes week by week.'],
    ['Which plan should I choose?', 'Local covers a small set of questions. Starter expands the catalog and competitor coverage. Choose Growth or Scale to write your own questions. If you want our team to make the changes, book a call with me.'],
    ['What happens on the call?', 'In 30 minutes we review your business, target market and the questions buyers ask. We agree on what the Unbound team would do and what you’d handle.'],
    ['When will AI start mentioning my brand?', 'Each model decides what to cite for each request. No one can promise a mention or a date. We rerun questions and compare mentions, sources and competitors to see what changed.'],
    ['Do the plans include other growth services?', 'Each plan covers the work listed here. If the findings point to a positioning change, a paid campaign or automated follow-up, we’ll scope it with you as a separate project.'],
  ],
};

export function GeoQuestions({ query }: { query: string }) {
  const lang = useLang();
  const es = lang === 'es';
  return (
    <section className="frame spread geo-questions">
      <div>
        <h2>{es ? 'Antes de elegir.' : 'Before you choose.'}</h2>
        <Link className="text-link" to={localePath('/', lang) + query + '#services'}>
          {es ? 'Ver mis servicios de growth' : 'Explore my growth services'} <Arrow />
        </Link>
      </div>
      <div>
        {questions[lang].map(([question, answer]) => (
          <details key={question}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
