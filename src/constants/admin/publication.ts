import type { Publication } from "@/types/offers/contracts";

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
