import { eq } from "drizzle-orm";
import catalog from "@/content/jobs.json";
import type { Database } from "@/services/database/connection";
import { appMeta } from "@/services/database/schema/metadata";
import { jobs } from "./schema/offer";
import { jobPublications } from "./schema/publication";
import { transaction } from "@/services/database/transaction";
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
