import { CommunityOpportunities } from "./CommunityOpportunities";
import Subscribe from "./Subscribe";
import { directoryFacts } from "@/lib/offers/directory-facts";
import Directory from "./Directory";
import { listJobs } from "@/lib/data/db";

export function JobDirectory() {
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
      <Directory jobs={jobs} />
      <Subscribe inline />
      <CommunityOpportunities />
    </>
  );
}
