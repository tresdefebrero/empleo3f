import type { SortQuery } from "@/types/tables/sort";

export type JobsQuery = SortQuery & {
  q?: string;
  estado?: string;
  publicacion?: string;
  postulaciones?: string;
  app?: string;
};
