import { OfferMutationError } from "@/lib/offers/offer-mutation-error";
import { applicationPageSize } from "@/constants/pagination";
import { applicantSortColumns } from "@/constants/admin/sort";

import { and, count, desc, eq, getColumns, sql } from "drizzle-orm";
import { appMeta, applications, jobPublications, jobs } from "./schema";
import { transaction } from "./sqlite-transaction";
import { setupAuthStorage } from "@/lib/auth/storage";
import { setupSessionInventory } from "@/lib/auth/admin-session-inventory";
import { setupAudit } from "@/lib/admin/admin-audit";
import { sqlOrder, tableSort, type SortQuery } from "@/lib/admin/admin-sort";
import { isDeepStrictEqual } from "node:util";
import { DatabaseSync } from "node:sqlite";
import { connectDatabase, type Database } from "./database";
import { mkdirSync, readFileSync, chmodSync } from "node:fs";
import { resolve, join } from "node:path";
import { randomUUID } from "node:crypto";
import { jobSchema, type JobInput } from "@/schemas/offers/input";
import {
  officialUrl,
  type Job,
  type Publication,
} from "@/lib/offers/job-model";
export type { Job, Publication } from "@/lib/offers/job-model";

let connection: Database | undefined;

export { transaction } from "./sqlite-transaction";

export function setupProposalConfirmations(database: Database) {
  database.$client.exec(`CREATE TABLE IF NOT EXISTS proposal_submission_queue (
    id TEXT PRIMARY KEY, payload TEXT, recipient_hash TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS proposal_confirmation_mail (
    digest TEXT PRIMARY KEY, proposal_id TEXT NOT NULL REFERENCES proposal_submission_queue(id),
    issued INTEGER NOT NULL, expires INTEGER NOT NULL, secret TEXT,
    consumed_at INTEGER, available INTEGER NOT NULL DEFAULT 0, attempts INTEGER NOT NULL DEFAULT 0, lease TEXT
  );
  CREATE INDEX IF NOT EXISTS proposal_recipient ON proposal_submission_queue(recipient_hash);
  CREATE INDEX IF NOT EXISTS proposal_mail_expiry ON proposal_confirmation_mail(proposal_id,expires);
  CREATE INDEX IF NOT EXISTS proposal_mail_ready ON proposal_confirmation_mail(available) WHERE secret IS NOT NULL;`);
}

export function db(): Database {
  if (connection) return connection;
  const root = resolve(process.env.EMPLEO_DATA_DIR || ".data");
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const path = join(root, "empleo.sqlite");
  const client = new DatabaseSync(path);
  const database = connectDatabase(client);
  try {
    chmodSync(path, 0o600);
    database.$client.exec(`
      PRAGMA busy_timeout=5000;
      PRAGMA foreign_keys=ON;
      PRAGMA journal_mode=WAL;
      CREATE TABLE IF NOT EXISTS app_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
      CREATE TABLE IF NOT EXISTS jobs (
        id TEXT PRIMARY KEY, title TEXT NOT NULL, description TEXT NOT NULL, location TEXT NOT NULL,
        source TEXT NOT NULL, status TEXT NOT NULL CHECK(status IN ('open','closed','unverified')),
        publication TEXT NOT NULL DEFAULT 'published' CHECK(publication IN ('published','draft','archived')),
        fields TEXT NOT NULL, source_url TEXT, fields_complete INTEGER NOT NULL DEFAULT 1, revision INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS job_publications (
        id INTEGER PRIMARY KEY, job_id TEXT, title TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP
      );
      CREATE TABLE IF NOT EXISTS proposals (
        id TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('empleo','habilidad')),
        title TEXT NOT NULL, payload TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
        review_note TEXT NOT NULL DEFAULT '', reviewed_at TEXT,
        created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE INDEX IF NOT EXISTS proposals_queue ON proposals(status,created_at DESC);
      CREATE TABLE IF NOT EXISTS applications (
        id TEXT PRIMARY KEY, job_id TEXT REFERENCES jobs(id) ON DELETE SET NULL, job_key TEXT NOT NULL,
        job_title TEXT NOT NULL, name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL,
        answers TEXT NOT NULL, cv BLOB NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, reviewed_at TEXT, dismissed_at TEXT,
        UNIQUE(job_key,email)
      );
      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY, expires INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS application_cv_receipts (
        session_hash TEXT NOT NULL REFERENCES admin_sessions(token_hash) ON DELETE CASCADE,
        application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
        PRIMARY KEY(session_hash, application_id)
      );
      CREATE TABLE IF NOT EXISTS login_failures (
        scope TEXT PRIMARY KEY, count INTEGER NOT NULL, since INTEGER NOT NULL
      );
    `);
    setupSessionInventory(database);
    setupAuthStorage(database);
    setupProposalConfirmations(database);
    setupAudit(database);
    transaction(database, () => {
      if (
        !database
          .all(sql`PRAGMA table_info(jobs)`)
          .some((c) => c.name === "publication")
      ) {
        database.$client.exec(
          "ALTER TABLE jobs ADD COLUMN publication TEXT NOT NULL DEFAULT 'published' CHECK(publication IN ('published','draft','archived'))",
        );
      }
      database.$client.exec(
        "CREATE INDEX IF NOT EXISTS jobs_publication ON jobs(publication,created_at DESC); CREATE INDEX IF NOT EXISTS job_publications_latest ON job_publications(job_id,id DESC)",
      );
      const applicationColumns = database
        .all(sql`PRAGMA table_info(applications)`)
        .map((c) => c.name);
      if (!applicationColumns.includes("reviewed_at"))
        database.$client.exec(
          "ALTER TABLE applications ADD COLUMN reviewed_at TEXT",
        );
      if (!applicationColumns.includes("dismissed_at"))
        database.$client.exec(
          "ALTER TABLE applications ADD COLUMN dismissed_at TEXT",
        );
      database.$client.exec(
        "CREATE INDEX IF NOT EXISTS applications_new ON applications(created_at DESC) WHERE reviewed_at IS NULL; CREATE INDEX IF NOT EXISTS applications_by_job ON applications(job_id, created_at DESC);",
      );
      if (
        database
          .select({ exists: sql<number>`1` })
          .from(appMeta)
          .where(eq(appMeta.key, "jobs_seeded"))
          .get()
      )
        return;
      const source: unknown = JSON.parse(
        readFileSync(join(process.cwd(), "src/content/jobs.json"), "utf8"),
      );
      if (!Array.isArray(source))
        throw new Error("La lista inicial de ofertas debe ser un arreglo.");
      for (const item of source) {
        const { id } = item;
        if (typeof id !== "string" || !id.trim())
          throw new Error("Cada oferta inicial requiere un id.");
        const row = jobSchema.parse({
          ...item,
          sourceUrl: item.sourceUrl || item.officialUrl || item.url || "",
        });
        insertJob(database, id, row);
        if (item.applicationFieldsComplete === false)
          database
            .update(jobs)
            .set({ fields_complete: 0 })
            .where(eq(jobs.id, id))
            .run();
        if (row.status === "open" && row.publication !== "draft")
          database
            .insert(jobPublications)
            .values({ job_id: id, title: row.title })
            .run();
      }
      database.insert(appMeta).values({ key: "jobs_seeded", value: "1" }).run();
    });
    connection = database;
    return database;
  } catch (error) {
    database.$client.close();
    throw error;
  }
}

function insertJob(database: Database, id: string, data: JobInput) {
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

function fromRow(row: typeof jobs.$inferSelect): Job {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    location: row.location,
    source: officialUrl(row.source) ? "Oficina de Empleo" : row.source,
    status: row.status,
    fields: JSON.parse(row.fields),
  };
}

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
    .map(fromRow);
}
export function getJob(id: string): Job | undefined {
  const row = db()
    .select()
    .from(jobs)
    .where(and(eq(jobs.id, id), eq(jobs.publication, "published")))
    .get();
  return row && fromRow(row);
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
      ...fromRow(row),
      applicationCount: row.applicationCount,
      publication: row.publication,
      revision: row.revision,
    }));
}
export function getAdminJobDetails(id: string) {
  const row = db().select().from(jobs).where(eq(jobs.id, id)).get();
  return (
    row && {
      job: fromRow(row),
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
      const previous = fromRow(prior);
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
      throw new Error(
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

export function listJobApplications(
  jobId: string,
  requestedPage = 1,
  applicationId?: string,
  sortQuery: SortQuery = {},
) {
  const order = sqlOrder(
    applicantSortColumns,
    tableSort(sortQuery, applicantSortColumns, "fecha", "desc"),
    "rowid DESC",
  );
  const database = db();
  return transaction(
    database,
    () => {
      if (
        !database
          .select({ exists: sql<number>`1` })
          .from(jobs)
          .where(eq(jobs.id, jobId))
          .get()
      )
        return null;
      const total = Number(
        database
          .select({ n: count() })
          .from(applications)
          .where(eq(applications.job_id, jobId))
          .get()?.n || 0,
      );
      const pages = Math.max(1, Math.ceil(total / applicationPageSize));
      let page = Math.min(
        pages,
        Math.max(
          1,
          Number.isFinite(requestedPage) ? Math.trunc(requestedPage) : 1,
        ),
      );
      if (applicationId) {
        const ranks = database
          .select({
            id: applications.id,
            position:
              sql<number>`row_number() OVER (ORDER BY ${sql.raw(order)})`
                .mapWith(Number)
                .as("position"),
          })
          .from(applications)
          .where(eq(applications.job_id, jobId))
          .as("application_ranks");
        const rank = database
          .select({ position: ranks.position })
          .from(ranks)
          .where(eq(ranks.id, applicationId))
          .get();
        if (!rank) return null;
        page = Math.floor((rank.position - 1) / applicationPageSize) + 1;
      }
      const items = database
        .select({
          id: applications.id,
          name: applications.name,
          email: applications.email,
          phone: applications.phone,
          created_at: applications.created_at,
          reviewed_at: applications.reviewed_at,
          dismissed_at: applications.dismissed_at,
        })
        .from(applications)
        .where(eq(applications.job_id, jobId))
        .orderBy(sql.raw(order))
        .limit(applicationPageSize)
        .offset((page - 1) * applicationPageSize)
        .all()
        .map((row) => ({
          id: String(row.id),
          name: String(row.name),
          email: String(row.email),
          phone: String(row.phone),
          createdAt: String(row.created_at),
          reviewedAt: row.reviewed_at ? String(row.reviewed_at) : null,
          dismissed: row.dismissed_at !== null,
        }));
      return { items, page, pages, total };
    },
    "read",
  );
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
