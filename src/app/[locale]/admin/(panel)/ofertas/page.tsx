import type { JobsQuery } from "@/types/offers/admin";
import { JobsTable } from "./jobs-table";
export default function AdminJobs({
  searchParams,
}: {
  searchParams: Promise<JobsQuery>;
}) {
  return <JobsTable searchParams={searchParams} />;
}
