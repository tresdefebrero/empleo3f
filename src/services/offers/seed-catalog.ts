import type { Database } from "@/types/database/connection";
import { eq } from "drizzle-orm";
import catalog from "@/data/offers/jobs.json";
import { appMeta } from "@/database/schema/metadata/metadata";
import { jobs } from "@/database/schema/offers/offer";
import { jobPublications } from "@/database/schema/offers/publication";
import { transaction } from "@/database/transaction";
import { seedCatalogSchema } from "@/schemas/offers/seed-catalog";
import { insertJob } from "./writes";

const catalogSeedKey = "jobs_seeded";

export function seedCatalog(database: Database, source: unknown = catalog) {
  return transaction(database, () => {
    const existing = database
      .select({ key: appMeta.key })
      .from(appMeta)
      .where(eq(appMeta.key, catalogSeedKey))
      .get();
    if (existing) return 0;

    const offers = seedCatalogSchema.parse(source);
    for (const { id, applicationFieldsComplete, ...offer } of offers) {
      insertJob(database, id, offer);
      if (applicationFieldsComplete === false) {
        database
          .update(jobs)
          .set({ fields_complete: 0 })
          .where(eq(jobs.id, id))
          .run();
      }
      if (offer.status === "open" && offer.publication !== "draft") {
        database
          .insert(jobPublications)
          .values({ job_id: id, title: offer.title })
          .run();
      }
    }

    database.insert(appMeta).values({ key: catalogSeedKey, value: "1" }).run();
    return offers.length;
  });
}
