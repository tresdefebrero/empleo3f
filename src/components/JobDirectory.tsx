import type { DirectorySearch } from "@/schemas/offers/directory-search";
import { CommunityOpportunities } from "./CommunityOpportunities";
import Subscribe from "./Subscribe";
import Directory from "./Directory";
import { publicOfferCatalog } from "@/lib/offers/public-offers";

export async function JobDirectory({ filters }: { filters: DirectorySearch }) {
  const { directory: jobs } = await publicOfferCatalog();
  return (
    <>
      <Directory key={JSON.stringify(filters)} jobs={jobs} filters={filters} />
      <Subscribe />
      <CommunityOpportunities />
    </>
  );
}
