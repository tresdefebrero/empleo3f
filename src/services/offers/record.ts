import type { Job } from "@/types/offers/offer";
import { jobs } from "@/database/schema/offers/offer";
import { webUrl } from "@/utils/url/web-url";

export function jobFromRow(row: typeof jobs.$inferSelect): Job {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    source: webUrl(row.source) ? "Oficina de Empleo" : row.source,
    status: row.status,
    fields: JSON.parse(row.fields),
  };
}
