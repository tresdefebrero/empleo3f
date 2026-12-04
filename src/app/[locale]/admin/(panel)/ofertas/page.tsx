import { ViewerOffers } from "./ViewerOffers";
import { requirePanelAccess } from "@/lib/auth/admin-session";
import type { JobsQuery } from "@/types/offers/admin";
import { JobsTable } from "./jobs-table";
export default async function AdminJobs({
  searchParams,
}: {
  searchParams: Promise<JobsQuery>;
}) {
  const access = await requirePanelAccess();
  if (access.mode === "viewer") return <ViewerOffers query={await searchParams} />;
  return <JobsTable searchParams={searchParams} />;
}
