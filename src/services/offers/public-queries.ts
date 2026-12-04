import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";
import { jobDetails, listJobs, publishedJobRevision } from "@/services/offers/queries";
import {
  publicOfferCacheSeconds,
  publicOffersTag,
} from "@/constants/offers/cache";
import { directoryFacts } from "@/lib/offers/directory-facts";

export const publicOfferCatalog = unstable_cache(
  async () => {
    const jobs = listJobs()
      .filter((job) => job.status !== "closed")
      .map((job) => ({
        id: job.id,
        title: job.title,
        status: job.status,
        ...directoryFacts(job),
      }));
    return {
      directory: [...jobs].sort((a, b) =>
        b.id.localeCompare(a.id, "es", { numeric: true }),
      ),
      open: jobs.filter((job) => job.status === "open"),
    };
  },
  ["public-offer-catalog-v1", process.env.EMPLEO_DATA_DIR ?? ".data"],
  { revalidate: publicOfferCacheSeconds, tags: [publicOffersTag] },
);

const offerAtRevision = unstable_cache(
  async (id: string, revision: number) => {
    const detail = jobDetails(id);
    return detail?.revision === revision ? detail : null;
  },
  ["public-offer-revision-v1", process.env.EMPLEO_DATA_DIR ?? ".data"],
  { revalidate: publicOfferCacheSeconds },
);

export const publicOfferDetails = cache(async (id: string) => {
  await connection();
  // Consult the live publication flag before considering any cached content.
  const revision = publishedJobRevision(id);
  if (revision === undefined) return undefined;
  // If publication changed between the two reads, fall back to the current row.
  return (await offerAtRevision(id, revision)) ?? jobDetails(id);
});
