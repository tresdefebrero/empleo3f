import { randomUUID } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { and, eq, sql } from "drizzle-orm";
import type { Database } from "@/services/database/connection";
import { db } from "@/services/database/connection";
import { jobPublications } from "@/services/offers/schema/publication";
import { jobs } from "@/services/offers/schema/offer";
import { transaction } from "@/services/database/transaction";
import { officialUrl, type Job, type Publication } from "@/lib/offers/job-model";
import { OfferMutationError } from "@/lib/offers/offer-mutation-error";
import { jobSchema, type JobInput } from "@/schemas/offers/input";
import { jobFromRow } from "./record";

export function insertJob(database: Database, id: string, data: JobInput) {
  database
    .insert(jobs)
    .values({
      id: id,
      title: data.title,
      description: data.description,
      location: data.location,
      source: data.source,
      status: data.status,
      fields: JSON.stringify(data.fields),
      source_url: data.sourceUrl || officialUrl(data.source),
      publication: data.publication ?? "published",
    })
    .run();
}

export function saveJob(
  id: string | undefined,
  input: JobInput,
  revision?: number,
) {
  return saveJobWithResult(id, input, revision).id;
}

export function saveJobWithResult(
  id: string | undefined,
  input: JobInput,
  revision?: number,
) {
  const data = jobSchema.parse(input);
  const database = db();
  return transaction(database, () => {
    const key = id || randomUUID();
    let previousPublication: Publication | undefined;
    let wasOpenPublished = false;
    let publication: Publication = data.publication ?? "published";
    if (id) {
      const prior = database.select().from(jobs).where(eq(jobs.id, id)).get();
      if (!prior || Number(prior.revision) !== revision)
        throw new OfferMutationError(
          "staleOffer",
          "La oferta cambió. Recargá la página.",
        );
      if (prior.publication === "archived")
        throw new OfferMutationError(
          "editArchivedOffer",
          "La oferta está archivada. Restaurala como borrador antes de editarla.",
        );
      publication = data.publication ?? (prior.publication as Publication);
      previousPublication = prior.publication as Publication;
      const previous = jobFromRow(prior);
      const sourceUrl = data.sourceUrl || officialUrl(data.source);
      if (
        prior.title === data.title &&
        prior.description === data.description &&
        prior.location === data.location &&
        (prior.source === data.source || previous.source === data.source) &&
        prior.status === data.status &&
        isDeepStrictEqual(previous.fields, data.fields) &&
        (!sourceUrl || prior.source_url === sourceUrl) &&
        publication === previousPublication
      ) {
        return { id: key, changed: false, previousPublication };
      }
      wasOpenPublished =
        prior.status === "open" && prior.publication === "published";
      database
        .update(jobs)
        .set({
          title: data.title,
          description: data.description,
          location: data.location,
          source: data.source,
          status: data.status,
          fields: JSON.stringify(data.fields),
          source_url: sourceUrl ?? prior.source_url,
          publication,
          revision: sql`${jobs.revision} + 1`,
        })
        .where(eq(jobs.id, id))
        .run();
    } else {
      insertJob(database, key, data);
    }
    recordPublication(
      database,
      key,
      data.title,
      wasOpenPublished,
      data.status,
      publication,
    );
    return { id: key, changed: true, previousPublication };
  });
}

function recordPublication(
  database: Database,
  id: string,
  title: string,
  wasOpenPublished: boolean,
  status: string,
  publication: Publication,
) {
  if (!wasOpenPublished && status === "open" && publication === "published") {
    database.insert(jobPublications).values({ job_id: id, title: title }).run();
  }
}

export type JobStateChange =
  | { publication: Publication; from?: Publication }
  | { status: Job["status"] };

// Caller holds a write transaction so the state change and publication event commit together.
export function applyJobStateChange(
  database: Database,
  id: string,
  revision: number,
  change: JobStateChange,
) {
  const row = database
    .select({
      title: jobs.title,
      status: jobs.status,
      publication: jobs.publication,
      revision: jobs.revision,
    })
    .from(jobs)
    .where(eq(jobs.id, id))
    .get();
  if (!row || row.revision !== revision) return "conflict";
  if ("from" in change && change.from !== row.publication) return "conflict";

  const publication =
    "publication" in change
      ? change.publication
      : (row.publication as Publication);
  const status =
    "status" in change ? change.status : (row.status as Job["status"]);
  if (publication === row.publication && status === row.status)
    return "unchanged";
  if (row.publication === "archived" && publication !== "draft")
    return "archived";
  database
    .update(jobs)
    .set({
      publication: publication,
      status: status,
      revision: sql`revision+1`,
    })
    .where(eq(jobs.id, id))
    .run();
  recordPublication(
    database,
    id,
    String(row.title),
    row.publication === "published" && row.status === "open",
    status,
    publication,
  );
  return "updated";
}

export function setJobPublication(
  id: string,
  target: Publication,
  revision: number,
) {
  if (!["published", "draft", "archived"].includes(target))
    throw Error("Estado de publicación inválido.");
  const database = db();
  const result = transaction(database, () =>
    applyJobStateChange(database, id, revision, { publication: target }),
  );
  if (result === "conflict")
    throw new OfferMutationError(
      "staleOffer",
      "La oferta cambió. Recargá la página.",
    );
  if (result === "archived")
    throw new OfferMutationError(
      "publishArchivedOffer",
      "Restaurá la oferta como borrador antes de publicarla.",
    );
  return result;
}

export function deleteJob(id: string, revision: number) {
  const result = db()
    .delete(jobs)
    .where(and(eq(jobs.id, id), eq(jobs.revision, revision)))
    .run();
  if (!result.changes)
    throw new OfferMutationError(
      "staleOffer",
      "La oferta cambió. Recargá la página.",
    );
}
