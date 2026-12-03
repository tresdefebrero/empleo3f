export const suggestions = [
  "¿Qué ofertas están abiertas?",
  "¿Cómo me postulo a una oferta?",
  "¿Cómo recibo avisos de nuevos empleos?",
] as const;

export const whatsapp = "https://wa.me/5491131824779";
export type Answer = { text: string; links: { href: string; label: string }[] };
