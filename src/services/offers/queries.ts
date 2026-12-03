import type { Publication } from "@/types/offers/contracts";
import type { Job } from "@/types/offers/offer";
import { and, count, desc, eq, getColumns, sql } from "drizzle-orm";
import { db } from "@/services/database/connection";
import { applications } from "@/services/applications/schema/application";
import { jobs } from "@/services/offers/schema/offer";
import { jobFromRow } from "./record";

export function listJobs(status?: Job["status"]): Job[] {
  return db()
    .select()
    .from(jobs)
    .where(
      and(
        eq(jobs.publication, "published"),
        status ? eq(jobs.status, status) : undefined,
      ),
    )
    .orderBy(desc(jobs.created_at), sql`rowid DESC`)
    .all()
    .map(jobFromRow);
}
export function getJob(id: string): Job | undefined {
  const row = db()
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, id), eq(jobs.publication, "published")))
    .get();
  return row && jobFromRow(row);
}
export function publishedJobRevision(id: string) {
  const row = db()
    .select({ revision: jobs.revision })
    .from(jobs)
    .where(and(eq(jobs.id, id), eq(jobs.publication, "published")))
    .get();
  return row ? Number(row.revision) : undefined;
}
export function jobDetails(id: string) {
  const detail = getAdminJobDetails(id);
  return detail?.publication === "published" ? detail : undefined;
}
export function listAdminJobs() {
  const database = db();
  const totals = database
    .select({ job_id: applications.job_id, total: count().as("total") })
    .from(applications)
    .groupBy(applications.job_id)
    .as("totals");
  return database
    .select({
      ...getColumns(jobs),
      applicationCount: sql`COALESCE(${totals.total}, 0)`.mapWith(Number),
    })
    .from(jobs)
    .leftJoin(totals, eq(totals.job_id, jobs.id))
    .orderBy(desc(jobs.created_at), sql`"jobs".rowid DESC`)
    .all()
    .map((row) => ({
      ...jobFromRow(row),
      applicationCount: row.applicationCount,
      publication: row.publication,
      revision: row.revision,
    }));
}
export function getAdminJobDetails(id: string) {
  const row = db().select().from(jobs).where(eq(jobs.id, id)).get();
  return (
    row && {
      job: jobFromRow(row),
      publication: row.publication as Publication,
      revision: Number(row.revision),
      fieldsComplete: !!row.fields_complete,
      sourceUrl: row.source_url ? String(row.source_url) : null,
    }
  );
}
export function getSourceUrl(id: string) {
  return jobDetails(id)?.sourceUrl || null;
}

export function openOfferIds() {
  return db()
    .select({ id: jobs.id })
    .from(jobs)
    .where(and(eq(jobs.publication, "published"), eq(jobs.status, "open")))
    .orderBy(jobs.id)
    .all();
}
