import type { JobDirectoryProps } from "@/types/offers/directory";
import Directory from "./Directory";
import { publicOfferCatalog } from "@/lib/offers/public-offers";

export async function JobDirectory({ filters }: JobDirectoryProps) {
  const { directory: jobs } = await publicOfferCatalog();
  return (
    <Directory key={JSON.stringify(filters)} jobs={jobs} filters={filters} />
  );
}
