import {
  createHash,
  createHmac,
  randomBytes,
  timingSafeEqual,
} from "node:crypto";
import { recordAuditAccess } from "./admin-audit";
import { transaction } from "./sqlite-transaction";
import { db } from "./db";

export const adminCookie = "empleo_admin_session";
export const sessionSeconds = 8 * 60 * 60;
const digest = (value: string) => createHash("sha256").update(value).digest();

function credentials() {
  const username = process.env.ADMIN_USERNAME;
  const password = process.env.ADMIN_PASSWORD;
  return username && password && password.length >= 16
    ? { username, password }
    : null;
}
function sessionKey(token: string) {
  const config = credentials();
  return (
    config &&
    createHmac("sha256", config.password)
      .update(config.username + "\0" + token)
      .digest("hex")
  );
}

export function login(username: string, password: string, now = Date.now()) {
  const config = credentials();
  if (!config) return null;
  const database = db();
  return transaction(database, () => {
    const attempts = database
      .prepare("SELECT count,since FROM login_failures WHERE scope='admin'")
      .get();
    const windowMs = 5 * 60 * 1000;
    if (
      attempts &&
      Number(attempts.since) > now - windowMs &&
      Number(attempts.count) >= 12
    )
      return null;
    const userMatches = timingSafeEqual(
      digest(username),
      digest(config.username),
    );
    const passwordMatches = timingSafeEqual(
      digest(password),
      digest(config.password),
    );
    if (!userMatches || !passwordMatches) {
      database
        .prepare(
          `INSERT INTO login_failures VALUES('admin',1,?)
      ON CONFLICT(scope) DO UPDATE SET count=CASE WHEN since <= ? THEN 1 ELSE count+1 END,
      since=CASE WHEN since <= ? THEN excluded.since ELSE since END`,
        )
        .run(now, now - windowMs, now - windowMs);
      recordAuditAccess(database, {
        actor: "no autenticado",
        action: "session.login_failed",
        entityType: "session",
      });
      return null;
    }
    database.prepare("DELETE FROM login_failures WHERE scope='admin'").run();
    database.prepare("DELETE FROM admin_sessions WHERE expires <= ?").run(now);
    const token = randomBytes(32).toString("hex");
    database
      .prepare("INSERT INTO admin_sessions VALUES(?,?)")
      .run(sessionKey(token)!, now + sessionSeconds * 1000);
    recordAuditAccess(database, {
      actor: config.username,
      action: "session.login",
      entityType: "session",
    });
    return token;
  });
}
export function isSessionValid(token?: string, now = Date.now()) {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return false;
  const key = sessionKey(token);
  return (
    !!key &&
    !!db()
      .prepare("SELECT 1 FROM admin_sessions WHERE token_hash=? AND expires>?")
      .get(key, now)
  );
}
export function authenticatedAdmin(
  token?: string,
  now = Date.now(),
): string | null {
  return isSessionValid(token, now) ? credentials()!.username : null;
}
export function revokeSession(token?: string) {
  if (!token) return;
  const key = sessionKey(token);
  if (!key) return;
  const database = db();
  transaction(database, () => {
    const revoked = database
      .prepare(
        "DELETE FROM admin_sessions WHERE token_hash=? RETURNING expires",
      )
      .get(key);
    if (revoked && Number(revoked.expires) > Date.now())
      recordAuditAccess(database, {
        actor: credentials()!.username,
        action: "session.logout",
        entityType: "session",
      });
  });
}
