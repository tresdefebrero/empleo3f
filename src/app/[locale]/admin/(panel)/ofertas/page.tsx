import { JobsTable, type JobsQuery } from "./jobs-table";
export default function AdminJobs({
  searchParams,
}: {
  searchParams: Promise<JobsQuery>;
}) {
  return <JobsTable searchParams={searchParams} />;
}
