import { and, eq } from "drizzle-orm";
import { db } from "@/lib/data/db";
import { applications, jobs } from "@/lib/data/schema";

// Only authenticated callers resolve a shared application. The destination is always a local admin route.
export function adminLanding(job: unknown, application: unknown) {
  if (
    typeof job !== "string" ||
    typeof application !== "string" ||
    !job ||
    !application ||
    job.length > 200 ||
    application.length > 200
  )
    return "/admin";
  const row = db()
    .select({ publication: jobs.publication })
    .from(jobs)
    .innerJoin(applications, eq(applications.job_key, jobs.id))
    .where(and(eq(jobs.id, job), eq(applications.id, application)))
    .get();
  if (!row) return "/admin";
  const base =
    row.publication === "archived"
      ? "/admin/ofertas/archivo"
      : "/admin/ofertas";
  return (
    base + "?" + new URLSearchParams({ postulaciones: job, app: application })
  );
}
