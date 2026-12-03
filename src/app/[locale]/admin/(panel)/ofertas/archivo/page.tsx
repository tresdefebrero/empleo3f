import type { JobsQuery } from "@/types/offers/admin";
import { JobsTable } from "../jobs-table";
export default function ArchivedJobs({
  searchParams,
}: {
  searchParams: Promise<JobsQuery>;
}) {
  return <JobsTable archived searchParams={searchParams} />;
}
