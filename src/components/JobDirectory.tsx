import { CommunityOpportunities } from "./CommunityOpportunities";
import Subscribe from "./Subscribe";
import Directory from "./Directory";
import { listJobs } from "@/lib/db";

export function JobDirectory() {
  const jobs = listJobs()
    .filter((j) => j.status !== "closed")
    .sort((a, b) => b.id.localeCompare(a.id, "es", { numeric: true }))
    .map(({ id, title, location, status, description }) => ({
      id,
      title,
      location,
      description,
      status,
    }));
  return (
    <>
      <Directory jobs={jobs} />
      <Subscribe inline />
      <CommunityOpportunities />
    </>
  );
}
