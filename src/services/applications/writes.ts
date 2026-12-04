import { randomUUID } from "node:crypto";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/database/connection";
import { applications } from "@/database/schema/applications/application";
import { jobs } from "@/database/schema/offers/offer";
import { transaction } from "@/database/transaction";
import { OfferMutationError } from "@/services/offers/mutation-error";

export function saveApplication(
  id: string,
  revision: number,
  candidate: {
    name: string;
    email: string;
    phone: string;
    answers: unknown;
    cv: Uint8Array;
  },
) {
  const database = db();
  transaction(database, () => {
    const row = database
      .select({
        title: jobs.title,
        status: jobs.status,
        revision: jobs.revision,
      })
      .from(jobs)
      .where(and(eq(jobs.id, id), eq(jobs.publication, "published")))
      .get();
    if (!row || row.status !== "open" || Number(row.revision) !== revision) {
      throw new OfferMutationError(
        "staleOffer",
        "La oferta cambió. Actualizá la página antes de continuar.",
      );
    }
    database
      .insert(applications)
      .values({
        id: randomUUID(),
        job_id: id,
        job_key: id,
        job_title: String(row.title),
        name: candidate.name,
        email: candidate.email.toLowerCase(),
        phone: candidate.phone,
        answers: JSON.stringify(candidate.answers),
        cv: candidate.cv,
      })
      .onConflictDoNothing({
        target: [applications.job_key, applications.email],
      })
      .run();
  });
}

export function setApplicationDismissed(
  jobId: string,
  applicationId: string,
  dismissed: boolean,
) {
  const database = db();
  return transaction(database, () => {
    const filter = and(
      eq(applications.id, applicationId),
      eq(applications.job_id, jobId),
    );
    const prior = database
      .select({ dismissed_at: applications.dismissed_at })
      .from(applications)
      .where(filter)
      .get();
    const row = database
      .update(applications)
      .set({
        dismissed_at: dismissed
          ? sql`COALESCE(${applications.dismissed_at}, CURRENT_TIMESTAMP)`
          : null,
      })
      .where(filter)
      .returning({
        id: applications.id,
        dismissed_at: applications.dismissed_at,
      })
      .get();
    return row
      ? {
          id: String(row.id),
          dismissed: row.dismissed_at !== null,
          changed: prior?.dismissed_at !== row.dismissed_at,
        }
      : null;
  });
}
