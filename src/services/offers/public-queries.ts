import { unstable_cache } from "next/cache";
import { connection } from "next/server";
import { cache } from "react";
import { offerIdFromSegment } from "@/lib/offers/public-paths";
import { recordId } from "@/schemas/shared/record-id";
import { jobDetails, listOfferDirectoryRows, publishedOfferRevision } from "@/services/offers/queries";
import {
  publicOfferCacheSeconds,
  publicOffersTag,
} from "@/constants/offers/cache";
import { directoryFacts } from "@/lib/offers/directory-facts";

export const publicOfferCatalog = unstable_cache(
  async () => {
    const jobs = listOfferDirectoryRows().map((job) => ({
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

export const publicOfferDetails = cache(async (segment: string) => {
  await connection();
  // Consult the live publication flag before considering any cached content.
  const ids = [...new Set([segment, offerIdFromSegment(segment)])]
    .filter((id) => recordId.safeParse(id).success);
  const reference = publishedOfferRevision(ids);
  if (!reference) return undefined;
  const { id, revision } = reference;
  // If publication changed between the two reads, fall back to the current row.
  return (await offerAtRevision(id, revision)) ?? jobDetails(id);
});
