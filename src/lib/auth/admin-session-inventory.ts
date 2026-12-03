import { and, eq, gt, sql } from "drizzle-orm";
import {
  adminLoginTimes,
  adminSessionDetails,
  adminSessions,
} from "@/lib/data/schema";
import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import type { Database } from "@/lib/data/database";

type HeadersLike = Pick<Headers, "get">;
export type SessionContext = {
  agent: string | null;
  ip: string | null;
  location: string | null;
};

export function setupSessionInventory(database: Database) {
  database.$client.exec(`CREATE TABLE IF NOT EXISTS admin_session_details (
    token_hash TEXT PRIMARY KEY REFERENCES admin_sessions(token_hash) ON DELETE CASCADE,
    username TEXT NOT NULL, credential_scope TEXT NOT NULL, login_at INTEGER NOT NULL, last_seen INTEGER NOT NULL,
    user_agent TEXT, client_ip TEXT, client_location TEXT
  );
  CREATE INDEX IF NOT EXISTS admin_session_owner ON admin_session_details(username,credential_scope,last_seen DESC);
  CREATE TABLE IF NOT EXISTS admin_login_times(username TEXT PRIMARY KEY,last_login INTEGER NOT NULL);`);
}

export function sessionContext(headers: HeadersLike): SessionContext {
  const secret = process.env.ADMIN_SESSION_PROXY_SECRET;
  const proof = headers.get("x-empleo-proxy-key");
  const hash = (value: string) => createHash("sha256").update(value).digest();
  const trusted =
    !!secret &&
    secret.length >= 32 &&
    !!proof &&
    proof.length === secret.length &&
    timingSafeEqual(hash(proof), hash(secret));
  const ip = trusted ? headers.get("x-empleo-client-ip")?.trim() : null;
  const location = trusted
    ? headers.get("x-empleo-client-location")?.trim()
    : null;
  return {
    agent: headers.get("user-agent")?.slice(0, 512) || null,
    ip: ip && isIP(ip) ? ip : null,
    location:
      location && location.length <= 120 && !/[\x00-\x1F\x7F]/.test(location)
        ? location
        : null,
  };
}

export function recordSession(
  database: Database,
  key: string,
  username: string,
  scope: string,
  created: number,
  seen: number,
  context?: SessionContext,
) {
  // Selecting the live parent also handles a concurrent logout during adoption of an older session.
  database
    .insert(adminSessionDetails)
    .select(
      database
        .select({
          token_hash: adminSessions.token_hash,
          username: sql<string>`${username}`.as("username"),
          credential_scope: sql<string>`${scope}`.as("credential_scope"),
          login_at: sql<number>`${created}`.as("login_at"),
          last_seen: sql<number>`${seen}`.as("last_seen"),
          user_agent: sql<string | null>`${context?.agent ?? null}`.as("user_agent"),
          client_ip: sql<string | null>`${context?.ip ?? null}`.as("client_ip"),
          client_location: sql<string | null>`${context?.location ?? null}`.as("client_location"),
        })
        .from(adminSessions)
        .where(
          and(
            eq(adminSessions.token_hash, key),
            gt(adminSessions.expires, seen),
          ),
        ),
    )
    .onConflictDoNothing({ target: adminSessionDetails.token_hash })
    .run();
  database
    .insert(adminLoginTimes)
    .values({ username, last_login: created })
    .onConflictDoUpdate({
      target: adminLoginTimes.username,
      set: {
        last_login: sql`MAX(${adminLoginTimes.last_login}, excluded.last_login)`,
      },
    })
    .run();
}

export function deviceLabel(agent: string | null) {
  if (!agent) return "Dispositivo sin identificar";
  const browser = /Edg(?:A|iOS)?\//i.test(agent)
    ? "Edge"
    : /(?:OPR|Opera)\//i.test(agent)
      ? "Opera"
      : /(?:Firefox|FxiOS)\//i.test(agent)
        ? "Firefox"
        : /(?:Chrome|CriOS)\//i.test(agent)
          ? "Chrome"
          : /Safari\//i.test(agent)
            ? "Safari"
            : "Navegador sin identificar";
  const os = /iPad/i.test(agent)
    ? "iPadOS"
    : /iPhone|iPod/i.test(agent)
      ? "iOS"
      : /Android/i.test(agent)
        ? "Android"
        : /CrOS/i.test(agent)
          ? "ChromeOS"
          : /Windows/i.test(agent)
            ? "Windows"
            : /Mac OS X|Macintosh/i.test(agent)
              ? "macOS"
              : /Linux/i.test(agent)
                ? "Linux"
                : null;
  return os ? browser + " · " + os : browser;
}
