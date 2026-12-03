import type { Job } from "@/types/offers/offer";
import { jobs } from "@/services/offers/schema/offer";
import { officialUrl } from "@/lib/offers/job-model";

export function jobFromRow(row: typeof jobs.$inferSelect): Job {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    source: officialUrl(row.source) ? "Oficina de Empleo" : row.source,
    status: row.status,
    fields: JSON.parse(row.fields),
  };
}
