import { transaction } from "./sqlite-transaction";
import { setupSessionInventory } from "./admin-session-inventory";
import { setupAudit } from "./admin-audit";
import {
  sqlOrder,
  tableSort,
  applicantSortColumns,
  type SortQuery,
} from "./admin-sort";
import { isDeepStrictEqual } from "node:util";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, chmodSync } from "node:fs";
import { resolve, join } from "node:path";
import { randomUUID } from "node:crypto";
import {
  jobSchema,
  officialUrl,
  type JobInput,
  type Job,
  type Publication,
} from "./job-model";
export type { Job, Publication } from "./job-model";

let connection: DatabaseSync | undefined;

export { transaction } from "./sqlite-transaction";

export function setupProposalConfirmations(database: DatabaseSync) {
  database.exec(`CREATE TABLE IF NOT EXISTS proposal_submission_queue (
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

export function db(): DatabaseSync {
  if (connection) return connection;
  const root = resolve(process.env.EMPLEO_DATA_DIR || ".data");
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const path = join(root, "empleo.sqlite");
  const database = new DatabaseSync(path);
  try {
    chmodSync(path, 0o600);
    database.exec(`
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
    setupProposalConfirmations(database);
    setupAudit(database);
    transaction(database, () => {
      if (
        !database
          .prepare("PRAGMA table_info(jobs)")
          .all()
          .some((c) => c.name === "publication")
      ) {
        database.exec(
          "ALTER TABLE jobs ADD COLUMN publication TEXT NOT NULL DEFAULT 'published' CHECK(publication IN ('published','draft','archived'))",
        );
      }
      database.exec(
        "CREATE INDEX IF NOT EXISTS jobs_publication ON jobs(publication,created_at DESC); CREATE INDEX IF NOT EXISTS job_publications_latest ON job_publications(job_id,id DESC)",
      );
      const applicationColumns = database
        .prepare("PRAGMA table_info(applications)")
        .all()
        .map((c) => c.name);
      if (!applicationColumns.includes("reviewed_at"))
        database.exec("ALTER TABLE applications ADD COLUMN reviewed_at TEXT");
      if (!applicationColumns.includes("dismissed_at"))
        database.exec("ALTER TABLE applications ADD COLUMN dismissed_at TEXT");
      database.exec(
        "CREATE INDEX IF NOT EXISTS applications_new ON applications(created_at DESC) WHERE reviewed_at IS NULL; CREATE INDEX IF NOT EXISTS applications_by_job ON applications(job_id, created_at DESC);",
      );
      if (
        database.prepare("SELECT 1 FROM app_meta WHERE key='jobs_seeded'").get()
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
            .prepare("UPDATE jobs SET fields_complete=0 WHERE id=?")
            .run(id);
        if (row.status === "open" && row.publication !== "draft")
          database
            .prepare("INSERT INTO job_publications(job_id,title) VALUES (?,?)")
            .run(id, row.title);
      }
      database.prepare("INSERT INTO app_meta VALUES ('jobs_seeded','1')").run();
    });
    connection = database;
    return database;
  } catch (error) {
    database.close();
    throw error;
  }
}

function insertJob(database: DatabaseSync, id: string, data: JobInput) {
  database
    .prepare(
      "INSERT INTO jobs(id,title,description,location,source,status,fields,source_url,publication) VALUES(?,?,?,?,?,?,?,?,?)",
    )
    .run(
      id,
      data.title,
      data.description,
      data.location,
      data.source,
      data.status,
      JSON.stringify(data.fields),
      data.sourceUrl || officialUrl(data.source),
      data.publication ?? "published",
    );
}

function fromRow(row: Record<string, unknown>): Job {
  return {
    id: String(row.id),
    title: String(row.title),
    description: String(row.description),
    location: String(row.location),
    source: officialUrl(row.source) ? "Oficina de Empleo" : String(row.source),
    status: row.status as Job["status"],
    fields: JSON.parse(String(row.fields)),
  };
}

export function listJobs(status?: Job["status"]): Job[] {
  return db()
    .prepare(
      "SELECT * FROM jobs WHERE publication='published' " +
        (status ? "AND status=? " : "") +
        "ORDER BY created_at DESC,rowid DESC",
    )
    .all(...(status ? [status] : []))
    .map(fromRow);
}
export function getJob(id: string): Job | undefined {
  const row = db()
    .prepare("SELECT * FROM jobs WHERE id=? AND publication='published'")
    .get(id);
  return row && fromRow(row);
}
export function jobDetails(id: string) {
  const detail = getAdminJobDetails(id);
  return detail?.publication === "published" ? detail : undefined;
}
export function listAdminJobs() {
  return db()
    .prepare(
      `SELECT j.*, COALESCE(a.n,0) application_count FROM jobs j LEFT JOIN (SELECT job_id, COUNT(*) n FROM applications GROUP BY job_id) a ON a.job_id=j.id ORDER BY j.created_at DESC,j.rowid DESC`,
    )
    .all()
    .map((row) => ({
      ...fromRow(row),
      applicationCount: Number(row.application_count),
      publication: row.publication as Publication,
      revision: Number(row.revision),
    }));
}
export function getAdminJobDetails(id: string) {
  const row = db().prepare("SELECT * FROM jobs WHERE id=?").get(id);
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
      const prior = database.prepare("SELECT * FROM jobs WHERE id=?").get(id);
      if (!prior || Number(prior.revision) !== revision)
        throw Error("La oferta cambió. Recargá la página.");
      if (prior.publication === "archived")
        throw Error(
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
        .prepare(
          `UPDATE jobs SET title=?,description=?,location=?,source=?,status=?,fields=?,source_url=COALESCE(?,source_url),publication=?,revision=revision+1 WHERE id=?`,
        )
        .run(
          data.title,
          data.description,
          data.location,
          data.source,
          data.status,
          JSON.stringify(data.fields),
          data.sourceUrl || officialUrl(data.source),
          publication,
          id,
        );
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
  database: DatabaseSync,
  id: string,
  title: string,
  wasOpenPublished: boolean,
  status: string,
  publication: Publication,
) {
  if (!wasOpenPublished && status === "open" && publication === "published") {
    database
      .prepare("INSERT INTO job_publications(job_id,title) VALUES(?,?)")
      .run(id, title);
  }
}

export type JobStateChange =
  | { publication: Publication; from?: Publication }
  | { status: Job["status"] };

// Caller holds a write transaction so the state change and publication event commit together.
export function applyJobStateChange(
  database: DatabaseSync,
  id: string,
  revision: number,
  change: JobStateChange,
) {
  const row = database
    .prepare("SELECT title,status,publication,revision FROM jobs WHERE id=?")
    .get(id);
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
    .prepare(
      "UPDATE jobs SET publication=?,status=?,revision=revision+1 WHERE id=?",
    )
    .run(publication, status, id);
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
    throw Error("La oferta cambió. Recargá la página.");
  if (result === "archived")
    throw Error("Restaurá la oferta como borrador antes de publicarla.");
  return result;
}

export function deleteJob(id: string, revision: number) {
  const result = db()
    .prepare("DELETE FROM jobs WHERE id=? AND revision=?")
    .run(id, revision);
  if (!result.changes) throw new Error("La oferta cambió. Recargá la página.");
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
      .prepare(
        "SELECT title,status,revision FROM jobs WHERE id=? AND publication='published'",
      )
      .get(id);
    if (!row || row.status !== "open" || Number(row.revision) !== revision) {
      throw new Error(
        "La oferta cambió. Actualizá la página antes de continuar.",
      );
    }
    database
      .prepare(
        `INSERT INTO applications(id,job_id,job_key,job_title,name,email,phone,answers,cv) VALUES(?,?,?,?,?,?,?,?,?)
      ON CONFLICT(job_key,email) DO NOTHING`,
      )
      .run(
        randomUUID(),
        id,
        id,
        String(row.title),
        candidate.name,
        candidate.email.toLowerCase(),
        candidate.phone,
        JSON.stringify(candidate.answers),
        candidate.cv,
      );
  });
}

const applicationPageSize = 10;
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
      if (!database.prepare("SELECT 1 FROM jobs WHERE id=?").get(jobId))
        return null;
      const total = Number(
        database
          .prepare("SELECT COUNT(*) n FROM applications WHERE job_id=?")
          .get(jobId)?.n || 0,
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
        const rank = database
          .prepare(
            `SELECT pos FROM (SELECT id, ROW_NUMBER() OVER(ORDER BY ${order}) AS pos FROM applications WHERE job_id=?) WHERE id=?`,
          )
          .get(jobId, applicationId);
        if (!rank) return null;
        page = Math.floor((Number(rank.pos) - 1) / applicationPageSize) + 1;
      }
      const items = database
        .prepare(
          `SELECT id,name,email,phone,created_at,reviewed_at,dismissed_at FROM applications WHERE job_id=? ORDER BY ${order} LIMIT ? OFFSET ?`,
        )
        .all(jobId, applicationPageSize, (page - 1) * applicationPageSize)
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
    const prior = database
      .prepare("SELECT dismissed_at FROM applications WHERE id=? AND job_id=?")
      .get(applicationId, jobId);
    const row = database
      .prepare(
        `UPDATE applications SET
    dismissed_at=CASE WHEN ?=1 THEN COALESCE(dismissed_at,CURRENT_TIMESTAMP) ELSE NULL END
    WHERE id=? AND job_id=? RETURNING id,dismissed_at`,
      )
      .get(+dismissed, applicationId, jobId);
    return row
      ? {
          id: String(row.id),
          dismissed: row.dismissed_at !== null,
          changed: prior?.dismissed_at !== row.dismissed_at,
        }
      : null;
  });
}
