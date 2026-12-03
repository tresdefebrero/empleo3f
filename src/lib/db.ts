import { DatabaseSync } from "node:sqlite";
import { mkdirSync, readFileSync, chmodSync } from "node:fs";
import { resolve, join } from "node:path";
import { randomUUID } from "node:crypto";
import { jobSchema, officialUrl, type JobInput, type Job } from "./job-model";
export type { Job } from "./job-model";

let connection: DatabaseSync | undefined;

export function transaction<T>(database: DatabaseSync, work: () => T): T {
  database.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    database.exec("COMMIT");
    return result;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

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
        answers TEXT NOT NULL, cv BLOB NOT NULL, created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(job_key,email)
      );
      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY, expires INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS login_failures (
        scope TEXT PRIMARY KEY, count INTEGER NOT NULL, since INTEGER NOT NULL
      );
    `);
    setupProposalConfirmations(database);
    transaction(database, () => {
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
        if (row.status === "open")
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
      "INSERT INTO jobs(id,title,description,location,source,status,fields,source_url) VALUES(?,?,?,?,?,?,?,?)",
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

export function listJobs(): Job[] {
  return db()
    .prepare("SELECT * FROM jobs ORDER BY created_at DESC,rowid DESC")
    .all()
    .map(fromRow);
}
export function getJob(id: string): Job | undefined {
  const row = db().prepare("SELECT * FROM jobs WHERE id=?").get(id);
  return row && fromRow(row);
}
export function jobDetails(id: string) {
  const row = db().prepare("SELECT * FROM jobs WHERE id=?").get(id);
  return (
    row && {
      job: fromRow(row),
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
  const data = jobSchema.parse(input);
  const database = db();
  return transaction(database, () => {
    const key = id || randomUUID();
    let priorStatus: unknown;
    if (id) {
      const prior = database
        .prepare("SELECT status,revision FROM jobs WHERE id=?")
        .get(id);
      if (!prior || Number(prior.revision) !== revision)
        throw new Error("La oferta cambió. Recargá la página.");
      priorStatus = prior.status;
      database
        .prepare(
          "UPDATE jobs SET title=?,description=?,location=?,source=?,status=?,fields=?,source_url=COALESCE(?,source_url),revision=revision+1 WHERE id=?",
        )
        .run(
          data.title,
          data.description,
          data.location,
          data.source,
          data.status,
          JSON.stringify(data.fields),
          data.sourceUrl || officialUrl(data.source),
          id,
        );
    } else {
      insertJob(database, key, data);
    }
    if (data.status === "open" && priorStatus !== "open") {
      database
        .prepare("INSERT INTO job_publications(job_id,title) VALUES (?,?)")
        .run(key, data.title);
    }
    return key;
  });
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
      .prepare("SELECT title,status,revision FROM jobs WHERE id=?")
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
