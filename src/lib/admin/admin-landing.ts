import { sql } from "drizzle-orm";
import { db } from "@/lib/data/db";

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
  const row = db().get(
    sql`SELECT j.publication FROM jobs j JOIN applications a ON a.job_key=j.id WHERE j.id=${job} AND a.id=${application}`,
  );
  if (!row) return "/admin";
  const base =
    row.publication === "archived"
      ? "/admin/ofertas/archivo"
      : "/admin/ofertas";
  return (
    base + "?" + new URLSearchParams({ postulaciones: job, app: application })
  );
}
