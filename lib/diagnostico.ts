// The growth diagnostic at /crecer (/en/grow): six multiple-choice questions and
// a three-line readout built from the answers with fixed templates. No model
// call, no server: the same answers always give the same readout, and the
// readout is sent with the lead so Daniel reads what the visitor read.
//
// Copy rules: Spanish addresses the reader as tú, like the rest of the site's
// Spanish. No em dashes, no invented figures, no product or client names.

import type { Lang } from './i18n';

type L = Record<Lang, string>;

export type DxOption = { value: string; label: L };
export type DxQuestion = { key: DxKey; multi?: boolean; title: L; options: DxOption[] };

export type DxKey = 'revenue' | 'team' | 'role' | 'bottleneck' | 'tried' | 'urgency';
export type DxAnswers = Partial<Record<DxKey, string | string[]>>;

export const QUESTIONS: DxQuestion[] = [
  {
    key: 'bottleneck',
    title: { es: '¿Qué te cuesta más hoy?', en: 'What’s your biggest challenge right now?' },
    options: [
      { value: 'demand', label: { es: 'Conseguir más clientes potenciales', en: 'Finding more potential customers' } },
      { value: 'conversion', label: { es: 'Convertir las consultas en ventas', en: 'Turning inquiries into sales' } },
      { value: 'operations', label: { es: 'Entregar a tiempo todo lo que vendemos', en: 'Delivering what we sell on time' } },
      { value: 'expansion', label: { es: 'Entrar a otro mercado o lanzar una nueva línea', en: 'Entering a new market or launching a product line' } },
      { value: 'partnerships', label: { es: 'Encontrar aliados que nos ayuden a vender', en: 'Finding partners who can help us sell' } },
    ],
  },
  {
    key: 'tried',
    multi: true,
    title: { es: '¿Qué has probado para resolverlo?', en: 'What have you tried so far?' },
    options: [
      { value: 'agency', label: { es: 'Trabajar con una agencia de marketing', en: 'Working with a marketing agency' } },
      { value: 'ads', label: { es: 'Hacer mis propias campañas de anuncios', en: 'Running ads in-house' } },
      { value: 'sales', label: { es: 'Contratar vendedores', en: 'Hiring salespeople' } },
      { value: 'ai', label: { es: 'Usar IA o automatizar tareas', en: 'Using AI or automating tasks' } },
      { value: 'consulting', label: { es: 'Contratar una consultoría', en: 'Hiring a consultant' } },
      { value: 'nothing', label: { es: 'Nada todavía', en: 'Nothing yet' } },
    ],
  },
  {
    key: 'role',
    title: { es: '¿Qué haces en la empresa?', en: 'What’s your role at the company?' },
    options: [
      { value: 'owner', label: { es: 'Soy dueño, fundador o gerente general', en: 'I’m the owner, founder or CEO' } },
      { value: 'growth', label: { es: 'Dirijo ventas, marketing o crecimiento', en: 'I lead sales, marketing or growth' } },
      { value: 'ops', label: { es: 'Dirijo operaciones o tecnología', en: 'I lead operations or technology' } },
      { value: 'other', label: { es: 'Tengo otro rol', en: 'I have another role' } },
    ],
  },
  {
    key: 'team',
    title: { es: '¿Cuántas personas trabajan en tu empresa?', en: 'How many people work at your company?' },
    options: [
      { value: '1-10', label: { es: '1 a 10', en: '1 to 10' } },
      { value: '11-50', label: { es: '11 a 50', en: '11 to 50' } },
      { value: '51-200', label: { es: '51 a 200', en: '51 to 200' } },
      { value: '201-1000', label: { es: '201 a 1.000', en: '201 to 1,000' } },
      { value: 'gt1000', label: { es: 'Más de 1.000', en: 'Over 1,000' } },
    ],
  },
  {
    key: 'revenue',
    title: { es: '¿Cuánto factura tu empresa al año, aproximadamente?', en: 'About how much revenue does your company earn each year?' },
    options: [
      { value: 'lt250k', label: { es: 'Menos de US$250 mil', en: 'Under US$250K' } },
      { value: '250k-1m', label: { es: 'De US$250 mil a US$1 millón', en: 'US$250K to US$1M' } },
      { value: '1m-5m', label: { es: 'De US$1 a 5 millones', en: 'US$1M to US$5M' } },
      { value: '5m-20m', label: { es: 'De US$5 a 20 millones', en: 'US$5M to US$20M' } },
      { value: 'gt20m', label: { es: 'Más de US$20 millones', en: 'Over US$20M' } },
    ],
  },
  {
    key: 'urgency',
    title: { es: '¿Cuándo quieres ver los primeros resultados?', en: 'When do you want to see the first results?' },
    options: [
      { value: 'month', label: { es: 'Este mes', en: 'This month' } },
      { value: 'quarter', label: { es: 'Este trimestre', en: 'This quarter' } },
      { value: 'year', label: { es: 'Este año', en: 'This year' } },
      { value: 'exploring', label: { es: 'Solo estoy explorando opciones', en: 'I’m just exploring my options' } },
    ],
  },
];

const one = (a: DxAnswers, k: DxKey) => (typeof a[k] === 'string' ? (a[k] as string) : '');
const many = (a: DxAnswers, k: DxKey) => (Array.isArray(a[k]) ? (a[k] as string[]) : []);

export function isComplete(a: DxAnswers): boolean {
  return QUESTIONS.every((q) => (q.multi ? many(a, q.key).length > 0 : one(a, q.key) !== ''));
}

// For multiple prior attempts, pick one experiment in order of relevance to
// this particular problem. Tapping the same options in a different order
// should never change the advice.
type Attempt = 'agency' | 'ads' | 'sales' | 'ai' | 'consulting' | 'nothing';
type Guide = { measure: L; tests: Record<Attempt, L> };

const GUIDES: Record<string, Guide> = {
  demand: {
    measure: {
      es: 'Revisa de dónde llegaron tus últimas consultas. Por cada canal, cuenta cuántas personas pidieron precio o una cita.',
      en: 'Check where your latest inquiries came from. For each channel, count how many people asked for a price or a meeting.',
    },
    tests: {
      ads: {
        es: 'Prueba una versión de tu anuncio que diga en la primera línea para quién es la oferta.',
        en: 'Test a version of your ad that names the intended buyer in the first line.',
      },
      agency: {
        es: 'Toma una campaña de la agencia y cambia el botón de contacto por una invitación a pedir precio.',
        en: 'Take one agency campaign and change the contact button to invite people to request a quote.',
      },
      sales: {
        es: 'Pide a un vendedor que abra su próximo mensaje con el problema que le resolviste a un cliente parecido.',
        en: 'Have one salesperson open their next message with a problem you solved for a similar customer.',
      },
      consulting: {
        es: 'Elige un perfil de cliente de la consultoría. Escríbele a alguien con ese perfil y ofrécele una cita breve.',
        en: 'Pick one customer profile from the consulting work. Reach out to someone who fits and offer a short meeting.',
      },
      ai: {
        es: 'Prueba un mensaje automático que invite a pedir una cotización en la primera respuesta.',
        en: 'Try an automated first reply that invites the buyer to request a quote.',
      },
      nothing: {
        es: 'Pregunta a un cliente satisfecho a quién conoce con el mismo problema y pídele que te lo presente.',
        en: 'Ask a happy customer who else faces the same problem and request an introduction.',
      },
    },
  },
  conversion: {
    measure: {
      es: 'De tus últimas diez consultas, ¿cuántas terminaron en compra? En las demás, marca en qué paso se cortó la conversación.',
      en: 'How many of your last ten inquiries turned into sales? For the rest, mark where the conversation stopped.',
    },
    tests: {
      sales: {
        es: 'Pide a un vendedor que escriba a quien recibió una cotización y le pregunte «¿Qué te falta para decidir?».',
        en: 'Ask a salesperson to follow up on an open quote by asking “What do you still need to make a decision?”',
      },
      ads: {
        es: 'Abre tu anuncio y la página a la que lleva. Prueba repetir la oferta del anuncio junto al botón de compra.',
        en: 'Open your ad and its landing page. Try repeating the offer from the ad next to the purchase button.',
      },
      agency: {
        es: 'Toma una consulta de la campaña de la agencia. Responde con el precio y un único paso para comprar.',
        en: 'Pick an inquiry from the agency campaign. Reply with the price and one clear step to buy.',
      },
      ai: {
        es: 'Revisa una respuesta automática. Prueba cerrar con una pregunta concreta, como «¿Para cuándo lo necesitas?».',
        en: 'Review an automated reply. Try ending with a specific question like “When do you need it?”',
      },
      consulting: {
        es: 'Elige una recomendación de la consultoría para el paso donde pierdes más ventas. Pruébala en la próxima consulta.',
        en: 'Pick one consultant recommendation for the step where you lose the most sales. Try it on the next inquiry.',
      },
      nothing: {
        es: 'Retoma una cotización pendiente con un mensaje breve como «¿Qué duda te quedó sobre la propuesta?».',
        en: 'Follow up on an open quote with a short message like “What questions do you still have about the offer?”',
      },
    },
  },
  operations: {
    measure: {
      es: 'Sigue un pedido desde la venta hasta la entrega. Anota cuánto tiempo esperó en cada paso y ubica la espera más larga.',
      en: 'Trace one order from sale to delivery. Record how long it waited at each step and find the longest delay.',
    },
    tests: {
      ai: {
        es: 'Prueba un aviso automático a quien recibe el pedido en el paso más lento. Revisa cuánto tarda en empezar.',
        en: 'Try an automatic alert for the person handling the slowest step. Check how long it takes them to start.',
      },
      sales: {
        es: 'Pide a ventas que confirme fecha, alcance y datos del cliente antes de pasar el próximo pedido a entrega.',
        en: 'Ask sales to confirm the date, scope and customer details before handing off the next order.',
      },
      consulting: {
        es: 'Revisa con quien hace la entrega qué paso de aprobación podría simplificarse con una recomendación de la consultoría.',
        en: 'Ask the person handling delivery which approval they could simplify using a consultant’s recommendation.',
      },
      ads: {
        es: 'Prueba pedir la fecha de entrega deseada en el formulario del anuncio para detectar pedidos urgentes desde el inicio.',
        en: 'Try asking for the preferred delivery date on your ad form so you can spot urgent orders early.',
      },
      agency: {
        es: 'Prueba incluir el plazo real de entrega en la oferta de la agencia. Confírmalo antes de aceptar el pedido.',
        en: 'Try adding your actual delivery time to the agency offer. Confirm it before accepting the order.',
      },
      nothing: {
        es: 'Pregunta a quien recibe el pedido qué dato suele faltar. Agrégalo a una lista de verificación para la próxima venta.',
        en: 'Ask whoever receives the order what detail is often missing. Add it to a checklist for the next sale.',
      },
    },
  },
  expansion: {
    measure: {
      es: 'Elige un mercado o una línea nueva. De quienes reciben una oferta con precio, cuenta cuántos piden una cotización formal.',
      en: 'Pick one market or product line. Of the people who see an offer with a price, count how many request a formal quote.',
    },
    tests: {
      consulting: {
        es: 'Elige un segmento de la consultoría y muestra una oferta con precio y fecha de entrega a un posible comprador.',
        en: 'Pick one group from the consultant’s research and show a potential buyer an offer with a price and delivery date.',
      },
      sales: {
        es: 'Pide a un vendedor que presente la nueva oferta a un comprador y pregunte qué necesita para cotizar.',
        en: 'Ask a salesperson to show a buyer the new offer and ask what they need to request a quote.',
      },
      ads: {
        es: 'Prueba mostrar el precio en un anuncio dirigido al nuevo mercado. Ofrece enviar una cotización.',
        en: 'Test showing the price in one ad for the new market. Offer to send a quote.',
      },
      agency: {
        es: 'Adapta una pieza de la agencia al nuevo mercado y muéstrala con precio a un posible comprador.',
        en: 'Adapt one agency ad for the new market and show it to a potential buyer with the price included.',
      },
      ai: {
        es: 'Usa IA para adaptar la oferta al vocabulario del comprador. Verifica el precio y compártela con un posible cliente.',
        en: 'Use AI to rewrite the offer in the buyer’s language. Check the price and share it with a potential customer.',
      },
      nothing: {
        es: 'Escribe qué incluye la oferta, cuánto cuesta y cuándo entregas. Muéstrasela a un posible cliente y ofrece cotizar.',
        en: 'Write down what’s included, the price and the delivery date. Show it to a potential customer and offer a quote.',
      },
    },
  },
  partnerships: {
    measure: {
      es: 'Busca aliados que ya le vendan a tu tipo de cliente. De los que contactes, cuenta cuántos te presentan a un comprador.',
      en: 'Look for partners who already sell to your target customer. Of those you contact, count how many introduce you to a buyer.',
    },
    tests: {
      sales: {
        es: 'Pide a un vendedor que identifique a otro proveedor de un cliente y le proponga intercambiar presentaciones.',
        en: 'Ask a salesperson to identify a customer’s other supplier and suggest exchanging introductions.',
      },
      agency: {
        es: 'Pide a la agencia que te presente a una empresa con clientes similares y una oferta complementaria.',
        en: 'Ask the agency to introduce you to a company that sells a complementary product to similar buyers.',
      },
      consulting: {
        es: 'Pide a quien te asesoró que te presente a un proveedor que ya trabaje con el tipo de cliente que buscas.',
        en: 'Ask your consultant to introduce you to a supplier who already works with the type of buyer you want to reach.',
      },
      ads: {
        es: 'Convierte la oferta de tu anuncio en un mensaje breve que un posible aliado pueda reenviar a un cliente.',
        en: 'Turn the offer in your ad into a short message a potential partner can forward to a customer.',
      },
      ai: {
        es: 'Usa IA para redactar una presentación de dos frases. Revísala y pídele a un aliado potencial que la reenvíe.',
        en: 'Use AI to draft a two-sentence introduction. Review it and ask a potential partner to forward it.',
      },
      nothing: {
        es: 'Pregunta a un cliente qué otro proveedor le ayuda con el mismo problema. Pídele que te lo presente.',
        en: 'Ask a customer which other supplier helps with the same problem. Ask for an introduction.',
      },
    },
  },
};

const OWNER: Record<string, { small: L; larger: L }> = {
  owner: {
    small: { es: 'Lleva tú el registro en una hoja de cálculo.', en: 'Track the results yourself in a spreadsheet.' },
    larger: { es: 'Elige un solo equipo y encarga la prueba a su líder.', en: 'Choose one team and ask its lead to run the test.' },
  },
  growth: {
    small: { es: 'Anota qué respuesta recibes en cada caso.', en: 'Note the response you get in each case.' },
    larger: { es: 'Encarga la prueba a una persona de ventas.', en: 'Put one salesperson in charge of the test.' },
  },
  ops: {
    small: { es: 'Sigue un caso de principio a fin y anota el resultado.', en: 'Follow one case from start to finish and log the outcome.' },
    larger: { es: 'Pide a quien coordina el proceso que lleve el registro.', en: 'Ask the person coordinating the work to track the results.' },
  },
  other: {
    small: { es: 'Haz la prueba con quien atiende al cliente.', en: 'Run the test with whoever handles customer inquiries.' },
    larger: { es: 'Acuerda con el líder del área quién hará la prueba.', en: 'Agree with the team lead on who will run the test.' },
  },
};

const REVIEW: Record<string, L> = {
  month: { es: 'En siete días, compara los resultados con los de la semana anterior.', en: 'In seven days, compare the results with the previous week.' },
  quarter: { es: 'En dos semanas, revisa qué cambió y decide si repetir la prueba.', en: 'In two weeks, review what changed and decide whether to repeat the test.' },
  year: { es: 'En un mes, compara los resultados y decide qué mantener.', en: 'In a month, compare results and decide what to keep.' },
  exploring: { es: 'Reserva 15 minutos en una semana para revisar lo aprendido.', en: 'Set aside 15 minutes next week to review what you learned.' },
};

/** A measure, one change to test, and a person and time to review it. */
export function readout(a: DxAnswers, lang: Lang): string[] {
  const guide = GUIDES[one(a, 'bottleneck')] ?? GUIDES.demand;
  const tried = many(a, 'tried');
  const matches = Object.entries(guide.tests).filter(([key]) => key !== 'nothing' && tried.includes(key));
  const test = matches[0]?.[1] ?? guide.tests.nothing;
  const isolate = lang === 'es' ? ' Mantén lo demás igual.' : ' Keep everything else the same.';
  const owner = OWNER[one(a, 'role')] ?? OWNER.other;
  const task = one(a, 'team') === '1-10' ? owner.small : owner.larger;
  const review = REVIEW[one(a, 'urgency')] ?? REVIEW.exploring;
  return [guide.measure[lang], test[lang] + (matches.length > 1 ? isolate : ''), `${task[lang]} ${review[lang]}`];
}

/** The answers as readable lines for the lead message, in Spanish, with the raw values. */
export function answerLines(a: DxAnswers): string[] {
  return QUESTIONS.map((q) => {
    const vals = q.multi ? many(a, q.key) : [one(a, q.key)];
    const labels = vals.map((v) => q.options.find((o) => o.value === v)?.label.es ?? v);
    return `${q.title.es} ${labels.join(', ')} [${q.key}=${vals.join(',')}]`;
  });
}
