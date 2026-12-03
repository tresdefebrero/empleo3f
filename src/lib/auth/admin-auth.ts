import { sessionSeconds } from "@/constants/admin/session";

export { adminCookie, sessionSeconds } from "@/constants/admin/session";
import { and, desc, eq, gt, lt, lte, sql } from "drizzle-orm";
import {
  adminLoginTimes,
  adminSessionDetails,
  adminSessions,
  loginFailures,
} from "@/lib/data/schema";
import {
  createHash,
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { transaction } from "@/lib/data/sqlite-transaction";
import {
  recordSession,
  deviceLabel,
  type SessionContext,
} from "./admin-session-inventory";
import { db } from "@/lib/data/db";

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
  | { username: string; password: string; scope: string }
  | undefined;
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
      .select({ count: loginFailures.count, since: loginFailures.since })
      .from(loginFailures)
      .where(eq(loginFailures.scope, "admin"))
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
      const expired = sql`${loginFailures.since} <= ${now - windowMs}`;
      database
        .insert(loginFailures)
        .values({ scope: "admin", count: 1, since: now })
        .onConflictDoUpdate({
          target: loginFailures.scope,
          set: {
            count: sql`CASE WHEN ${expired} THEN 1 ELSE ${loginFailures.count} + 1 END`,
            since: sql`CASE WHEN ${expired} THEN excluded.since ELSE ${loginFailures.since} END`,
          },
        })
        .run();
      return null;
    }
    database
      .delete(loginFailures)
      .where(eq(loginFailures.scope, "admin"))
      .run();
    database.delete(adminSessions).where(lte(adminSessions.expires, now)).run();
    const token = randomBytes(32).toString("hex");
    const key = adminSessionKey(token)!;
    database
      .insert(adminSessions)
      .values({ token_hash: key, expires: now + sessionSeconds * 1000 })
      .run();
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
    .select({
      expires: adminSessions.expires,
      last_seen: adminSessionDetails.last_seen,
    })
    .from(adminSessions)
    .leftJoin(
      adminSessionDetails,
      eq(adminSessionDetails.token_hash, adminSessions.token_hash),
    )
    .where(
      and(eq(adminSessions.token_hash, key), gt(adminSessions.expires, now)),
    )
    .get();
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
      .update(adminSessionDetails)
      .set({ last_seen: now })
      .where(
        and(
          eq(adminSessionDetails.token_hash, key),
          lt(adminSessionDetails.last_seen, now),
        ),
      )
      .run();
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
  db().delete(adminSessions).where(eq(adminSessions.token_hash, key)).run();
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
  const current = eq(adminSessionDetails.token_hash, key);
  const rows = database
    .select({
      current,
      login_at: adminSessionDetails.login_at,
      last_seen: adminSessionDetails.last_seen,
      user_agent: adminSessionDetails.user_agent,
      client_ip: adminSessionDetails.client_ip,
      client_location: adminSessionDetails.client_location,
      expires: adminSessions.expires,
    })
    .from(adminSessionDetails)
    .innerJoin(
      adminSessions,
      eq(adminSessions.token_hash, adminSessionDetails.token_hash),
    )
    .where(
      and(
        eq(adminSessionDetails.username, username),
        eq(adminSessionDetails.credential_scope, scope),
        gt(adminSessions.expires, now),
      ),
    )
    .orderBy(
      desc(current),
      desc(adminSessionDetails.last_seen),
      desc(adminSessionDetails.login_at),
    )
    .all();
  return {
    lastLogin:
      Number(
        database
          .select({ last_login: adminLoginTimes.last_login })
          .from(adminLoginTimes)
          .where(eq(adminLoginTimes.username, username))
          .get()?.last_login,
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
