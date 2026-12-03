export const suggestions = [
  "¿Qué ofertas están abiertas?",
  "¿Cómo me postulo a una oferta?",
  "¿Cómo recibo avisos de nuevos empleos?",
  "¿Dónde queda la Oficina de Empleo y en qué horario atiende?",
  "¿Puedo pedir ayuda para armar mi CV?",
  "¿Quién selecciona y contacta a quienes se postulan?",
  "¿Tienen prioridad los vecinos de Tres de Febrero?",
  "¿Cómo envío mi CV para trabajar en la Municipalidad?",
  "¿Qué hago si no encuentro una oferta para mi perfil?",
  "¿Cómo consulto por capacitaciones?",
] as const;

export const whatsapp = "https://wa.me/5491131824779";
export type Answer = {
  text: string;
  links: { href: string; label: string; detail?: string }[];
  copies?: { label: string; value: string }[];
};
