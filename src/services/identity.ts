import {
  createHash,
  randomBytes,
  randomInt,
  timingSafeEqual,
} from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
const hash = (v: string) => createHash("sha256").update(v).digest("hex");
export function setupIdentity(database: DatabaseSync) {
  database.exec(`CREATE TABLE IF NOT EXISTS assistant_accounts(id TEXT PRIMARY KEY, used INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS assistant_sessions(token TEXT PRIMARY KEY,account TEXT NOT NULL,expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS assistant_challenges(id TEXT PRIMARY KEY,email TEXT NOT NULL UNIQUE,code_hash TEXT NOT NULL,attempts INTEGER NOT NULL DEFAULT 0,expires INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS assistant_code_mail(id TEXT PRIMARY KEY,email TEXT NOT NULL,code TEXT NOT NULL,available INTEGER NOT NULL DEFAULT 0);
    CREATE TABLE IF NOT EXISTS assistant_answers(key TEXT PRIMARY KEY,answer TEXT NOT NULL);`);
}
export function challenge(
  database: DatabaseSync,
  email: string,
  now = Date.now(),
) {
  setupIdentity(database);
  database.exec("BEGIN IMMEDIATE");
  try {
    database
      .prepare("DELETE FROM assistant_challenges WHERE expires<?")
      .run(now);
    database
      .prepare(
        "DELETE FROM assistant_code_mail WHERE id NOT IN(SELECT id FROM assistant_challenges)",
      )
      .run();
    const existing = database
      .prepare("SELECT * FROM assistant_challenges WHERE email=?")
      .get(email);
    if (existing && Number(existing.expires) > now + 540000) {
      database.exec("COMMIT");
      return String(existing.id);
    }
    const id = randomBytes(32).toString("hex");
    const code = String(randomInt(1000000)).padStart(6, "0");
    if (existing)
      database
        .prepare("DELETE FROM assistant_code_mail WHERE id=?")
        .run(existing.id);
    database
      .prepare(
        "INSERT OR REPLACE INTO assistant_challenges(id,email,code_hash,expires) VALUES(?,?,?,?)",
      )
      .run(id, email, hash(id + code), now + 600000);
    database
      .prepare("INSERT INTO assistant_code_mail VALUES(?,?,?,0)")
      .run(id, email, code);
    database.exec("COMMIT");
    return id;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}
export function verifyCode(
  database: DatabaseSync,
  id: string,
  code: string,
  now = Date.now(),
) {
  setupIdentity(database);
  database.exec("BEGIN IMMEDIATE");
  try {
    const row = database
      .prepare(
        "UPDATE assistant_challenges SET attempts=attempts+1 WHERE id=? AND expires>? AND attempts<5 RETURNING *",
      )
      .get(id, now);
    let session: string | undefined;
    if (
      row &&
      timingSafeEqual(
        Buffer.from(hash(id + code)),
        Buffer.from(String(row.code_hash)),
      )
    ) {
      const account = hash(String(row.email));
      session = randomBytes(32).toString("hex");
      database
        .prepare("INSERT OR IGNORE INTO assistant_accounts(id) VALUES(?)")
        .run(account);
      database
        .prepare("INSERT INTO assistant_sessions VALUES(?,?,?)")
        .run(hash(session), account, now + 30 * 86400000);
      database.prepare("DELETE FROM assistant_code_mail WHERE id=?").run(id);
      database.prepare("DELETE FROM assistant_challenges WHERE id=?").run(id);
    }
    database.exec("COMMIT");
    return session;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}
export function visitor(
  database: DatabaseSync,
  cookie?: string,
  now = Date.now(),
) {
  setupIdentity(database);
  const row =
    cookie &&
    database
      .prepare(
        `SELECT a.* FROM assistant_accounts a JOIN assistant_sessions s ON s.account=a.id WHERE s.token=? AND s.expires>?`,
      )
      .get(hash(cookie), now);
  return row
    ? { id: String(row.id), remaining: 3 - Number(row.used) }
    : { id: null, remaining: 3 };
}
