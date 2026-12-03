import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { transaction } from "./sqlite-transaction";
import {
  recordSession,
  deviceLabel,
  type SessionContext,
} from "./admin-session-inventory";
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
// A password change invalidates old cookies; only show sessions from the current credential generation.
let scopeCache:
  { username: string; password: string; scope: string } | undefined;
function credentialScope(config: { username: string; password: string }) {
  if (
    scopeCache?.username !== config.username ||
    scopeCache.password !== config.password
  ) {
    scopeCache = {
      ...config,
      scope: scryptSync(
        config.password,
        "empleo3f browser sessions:" + config.username,
        32,
      ).toString("hex"),
    };
  }
  return scopeCache.scope;
}

export function adminSessionKey(token: string) {
  const config = credentials();
  return (
    config &&
    createHmac("sha256", config.password)
      .update(config.username + "\0" + token)
      .digest("hex")
  );
}

export function login(
  username: string,
  password: string,
  now = Date.now(),
  context?: SessionContext,
) {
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
      return null;
    }
    database.prepare("DELETE FROM login_failures WHERE scope='admin'").run();
    database.prepare("DELETE FROM admin_sessions WHERE expires <= ?").run(now);
    const token = randomBytes(32).toString("hex");
    const key = adminSessionKey(token)!;
    database
      .prepare("INSERT INTO admin_sessions(token_hash,expires) VALUES(?,?)")
      .run(key, now + sessionSeconds * 1000);
    recordSession(
      database,
      key,
      config.username,
      credentialScope(credentials()!),
      now,
      now,
      context,
    );
    return token;
  });
}
export function isSessionValid(token?: string, now = Date.now()) {
  if (!token || !/^[0-9a-f]{64}$/.test(token)) return false;
  const key = adminSessionKey(token);
  if (!key) return false;
  const database = db();
  const session = database
    .prepare(
      `SELECT s.expires,d.last_seen FROM admin_sessions s LEFT JOIN admin_session_details d USING(token_hash) WHERE s.token_hash=? AND s.expires>?`,
    )
    .get(key, now);
  if (!session) return false;
  if (session.last_seen === null) {
    recordSession(
      database,
      key,
      credentials()!.username,
      credentialScope(credentials()!),
      Number(session.expires) - sessionSeconds * 1000,
      now,
    );
  } else if (Number(session.last_seen) <= now - 60_000) {
    database
      .prepare(
        "UPDATE admin_session_details SET last_seen=? WHERE token_hash=? AND last_seen<?",
      )
      .run(now, key, now);
  }
  return true;
}
export function authenticatedAdmin(
  token?: string,
  now = Date.now(),
): string | null {
  return isSessionValid(token, now) ? credentials()!.username : null;
}
export function revokeSession(token?: string) {
  if (!token) return;
  const key = adminSessionKey(token);
  if (!key) return;
  db().prepare("DELETE FROM admin_sessions WHERE token_hash=?").run(key);
}

export function browserSessionInventory(
  token: string | undefined,
  now = Date.now(),
) {
  const username = authenticatedAdmin(token, now);
  if (!username || !token) return null;
  const database = db();
  const key = adminSessionKey(token)!;
  const scope = credentialScope(credentials()!);
  const rows = database
    .prepare(
      `SELECT d.token_hash=? AS current,d.login_at,d.last_seen,d.user_agent,d.client_ip,d.client_location,s.expires
    FROM admin_session_details d JOIN admin_sessions s USING(token_hash)
    WHERE d.username=? AND d.credential_scope=? AND s.expires>? ORDER BY current DESC,d.last_seen DESC,d.login_at DESC`,
    )
    .all(key, username, scope, now);
  return {
    lastLogin:
      Number(
        database
          .prepare("SELECT last_login FROM admin_login_times WHERE username=?")
          .get(username)?.last_login,
      ) || null,
    sessions: rows.map((row) => ({
      current: !!row.current,
      device: deviceLabel(row.user_agent ? String(row.user_agent) : null),
      ip: row.client_ip ? String(row.client_ip) : null,
      location: row.client_location ? String(row.client_location) : null,
      loginAt: Number(row.login_at),
      lastSeen: Number(row.last_seen),
      expires: Number(row.expires),
    })),
  };
}
