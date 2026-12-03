import type { DirectorySearch } from "@/schemas/offers/directory-search";
import { CommunityOpportunities } from "./CommunityOpportunities";
import Subscribe from "./Subscribe";
import { directoryFacts } from "@/lib/offers/directory-facts";
import Directory from "./Directory";
import { listJobs } from "@/lib/data/db";

export function JobDirectory({ filters }: { filters: DirectorySearch }) {
  const jobs = listJobs()
    .filter((j) => j.status !== "closed")
    .sort((a, b) => b.id.localeCompare(a.id, "es", { numeric: true }))
    .map((job) => ({
      id: job.id,
      title: job.title,
      status: job.status,
      ...directoryFacts(job),
    }));
  return (
    <>
      <Directory key={JSON.stringify(filters)} jobs={jobs} filters={filters} />
      <Subscribe />
      <CommunityOpportunities />
    </>
  );
}
