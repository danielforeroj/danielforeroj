// The profile and official URLs are shared by both languages.
export const PROFILE = {
  name: "Daniel Forero",
  lead: "Your growth strategy",
  leadAccent: "starts with GEO.",
  sub: "I’m Daniel Forero, co-founder of Unbound. I study how AI compares your brand to competitors. We use that evidence to sharpen your positioning, write a clearer message and decide where to invest.",
  socials: [
    { name: "X", url: "https://www.x.com/danielforeroj/" },
    { name: "LinkedIn", url: "https://www.linkedin.com/in/danielforeroj/" },
    { name: "Instagram", url: "https://www.instagram.com/danielforeroj/" },
    { name: "TikTok", url: "https://www.tiktok.com/@danielforeroj" },
    { name: "YouTube", url: "https://www.youtube.com/@danielforeroj" },
    { name: "Telegram", url: "https://t.me/danielforeroj/" },
  ],

  email: "hello@danielforeroj.com",
};


export type Profile = typeof PROFILE;

export const PROFILE_ES: Profile = {
  ...PROFILE,
  lead: "Tu estrategia de growth",
  leadAccent: "empieza con GEO.",
  sub: "Soy Daniel Forero, cofundador de Unbound. Analizo cómo te compara la IA con tu competencia. Con esos datos definimos tu posicionamiento, afinamos tu mensaje y decidimos dónde invertir para crecer.",
};

export const PROFILES = { en: PROFILE, es: PROFILE_ES } as const;
