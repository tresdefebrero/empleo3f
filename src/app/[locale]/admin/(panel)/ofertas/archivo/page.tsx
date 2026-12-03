import { JobsTable, type JobsQuery } from "../jobs-table";
export default function ArchivedJobs({
  searchParams,
}: {
  searchParams: Promise<JobsQuery>;
}) {
  return <JobsTable archived searchParams={searchParams} />;
}
