import type { Publication } from "@/lib/job-model";
export const publicationLabels: Record<Publication, string> = {
  draft: "Borrador",
  published: "Publicada",
  archived: "Archivada",
};
export const feedback: Record<string, string> = {
  archivada: "La oferta se movió al archivo.",
  restaurada: "La oferta se restauró como borrador.",
  retirada: "Se retiró la publicación. La oferta quedó como borrador.",
  publicada: "La oferta se publicó.",
  eliminada: "Se eliminó la oferta.",
};
