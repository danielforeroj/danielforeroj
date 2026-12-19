import { PROFILE } from "./profile";

export type AboutCopy = {
  title: string;
  description: string;
  h1: string;
  lede: string;
  portraitAlt: string;
  sections: { heading: string; paragraphs: string[] }[];
  profilesHeading: string;
  profilesBody: string;
  emailLabel: string;
  companyHeading: string;
  faqHeading: string;
  faq: { q: string; a: string }[];
  cta: string;
  crumbHome: string;
  crumbAbout: string;
};

const EN: AboutCopy = {
  title: "About Daniel Forero | Co-founder of Unbound",
  description: "Daniel Forero, co-founder of Unbound, on brand positioning, how AI recommends brands, and his experience helping founders raise capital.",
  h1: "Daniel Forero",
  lede: "I’m Colombian, a dad, a husband and an Independiente Santa Fe fan. I co-founded Unbound and work with founders in English and Spanish.",
  portraitAlt: "Daniel Forero",
  sections: [
    {
      heading: "Why would someone choose you?",
      paragraphs: [
        "That’s the question I spend most of my time on. I help founders put into words what makes their product worth choosing, especially when a customer is weighing it against something they already use.",
        "I start a growth strategy by asking AI the same questions a buyer would. With Unbound GEO I can see which brands come up, how the answers describe them and what sources they cite. Then I compare those findings with what customers tell the team. That helps us decide whether to rewrite a page, make the case to a publication or change the offer.",
      ],
    },
    {
      heading: "The teams I’ve worked with",
      paragraphs: [
        "I’ve worked with teams including Mysten Labs (Sui), Synthetix, Cudis, Nansen and RappiPay. I’ve also taken part in funding rounds and helped other companies raise more than US$600 million in total.",
        "Over the past decade I’ve worked on launches for Wormhole and Immutable X and on digital collectibles for Quentin Tarantino and Doja Cat.",
        "At Outlier Ventures I mentor founders on how to explain their products and reach their first customers. I also host the AI and emerging technology segment of Anotelo, a Spanish-language podcast.",
      ],
    },
  ],
  profilesHeading: "Where to find me",
  profilesBody: "I use @danielforeroj on social media. You might also see my name written as Daniel Forero J.",
  emailLabel: "Email",
  companyHeading: "Unbound",
  faqHeading: "Questions",
  faq: [
    { q: "What is Unbound?", a: "I co-founded Unbound Operators LLC. We built Unbound GEO, OnDuty, Selah and Unbound OS. Unbound works with frontier technology companies in AI, fintech, Web3 and quantum computing. Unbound Growth Partners works with established businesses." },
    { q: "What do you look at in Unbound GEO?", a: "I look at which brands AI models recommend, how they describe each brand and which sources they cite in their answers." },
    { q: "How can I get in touch?", a: `Email me at ${PROFILE.email} or use the Work with me form.` },
  ],
  cta: "Work with me",
  crumbHome: "Home",
  crumbAbout: "About",
};

const ES: AboutCopy = {
  title: "Sobre Daniel Forero | Cofundador de Unbound",
  description: "Daniel Forero, cofundador de Unbound, habla de posicionamiento de marca, de cómo la IA recomienda empresas y de su experiencia en rondas de inversión.",
  h1: "Daniel Forero",
  lede: "Soy colombiano, papá y esposo. Soy hincha de Independiente Santa Fe. Cofundé Unbound y trabajo con fundadores tanto en español como en inglés.",
  portraitAlt: "Daniel Forero",
  sections: [
    {
      heading: "¿Por qué te elegiría un cliente?",
      paragraphs: [
        "A eso le dedico hoy la mayor parte de mi tiempo. Trabajo con fundadores para que puedan explicar por qué alguien elegiría su producto, sobre todo cuando ese cliente ya tiene otra forma de resolver el mismo problema.",
        "Empiezo una estrategia de growth con las preguntas que un comprador le haría a la IA. Con Unbound GEO veo qué marcas aparecen, cómo las describe y qué fuentes cita. Comparo eso con lo que los clientes le dicen al equipo. Así decidimos si conviene reescribir una página, hablar con un medio o ajustar la oferta.",
      ],
    },
    {
      heading: "Con quiénes he trabajado",
      paragraphs: [
        "He trabajado con equipos como Mysten Labs (Sui), Synthetix, Cudis, Nansen y RappiPay. También he participado en rondas de inversión y he ayudado a otras empresas a levantar, en total, más de US$600 millones.",
        "En la última década trabajé en lanzamientos para Wormhole e Immutable X y en colecciones digitales para Quentin Tarantino y Doja Cat.",
        "En Outlier Ventures acompaño a fundadores que están aprendiendo a explicar su producto y a llegar a sus primeros clientes. También presento el segmento de IA y tecnologías emergentes de Anotelo, un podcast en español.",
      ],
    },
  ],
  profilesHeading: "Dónde encontrarme",
  profilesBody: "En redes uso @danielforeroj. También puedes encontrar mi nombre escrito como Daniel Forero J.",
  emailLabel: "Correo",
  companyHeading: "Unbound",
  faqHeading: "Preguntas",
  faq: [
    { q: "¿Qué es Unbound?", a: "Soy cofundador de Unbound Operators LLC. Creamos Unbound GEO, OnDuty, Selah y Unbound OS. En Unbound trabajamos con empresas de IA, fintech, Web3 y computación cuántica. En Unbound Growth Partners acompañamos a negocios establecidos." },
    { q: "¿Qué analizas en Unbound GEO?", a: "Me fijo en qué marcas recomiendan los modelos de IA, cómo describen cada una y qué fuentes citan en sus respuestas." },
    { q: "¿Cómo te contacto?", a: `Puedes escribirme a ${PROFILE.email} o usar el formulario Trabaja conmigo.` },
  ],
  cta: "Trabaja conmigo",
  crumbHome: "Inicio",
  crumbAbout: "Sobre mí",
};

export const ABOUT = { en: EN, es: ES } as const;
