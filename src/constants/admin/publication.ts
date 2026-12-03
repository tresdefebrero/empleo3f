import type { Publication } from "@/lib/offers/job-model";

export const publicationLabels: Record<Publication, string> = {
  draft: "Borrador",
  published: "Publicada",
  archived: "Archivada",
};

export const statuses = {
  open: "Abierta",
  closed: "Cerrada",
  unverified: "Sin verificar",
};
