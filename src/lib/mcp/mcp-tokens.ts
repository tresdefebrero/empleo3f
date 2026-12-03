import { tokenLifetimeDays } from "@/constants/mcp";
import type { McpScope } from "@/schemas/mcp/credential-form";
import type { McpAdminIdentity } from "@/schemas/mcp/identity";
import { and, desc, eq, gt, isNull, or, sql } from "drizzle-orm";
import { mcpTokens } from "@/lib/data/schema";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { authSchema } from "@/lib/auth/schema";
import type { AdminIdentity } from "@/lib/auth/session";
import { adminSessionKey } from "@/lib/auth/admin-auth";
import { auditMutation } from "@/lib/admin/admin-audit";
import { db } from "@/lib/data/db";
import { mcpAdminGrants, mcpCvReceipts } from "./schema";

export { tokenLifetimeDays } from "@/constants/mcp";

const initialized = new WeakSet<ReturnType<typeof db>>();
function storage() {
  const database = db();
  if (initialized.has(database)) return database;
  database.run(sql`CREATE TABLE IF NOT EXISTS mcp_tokens (
    id TEXT PRIMARY KEY, username TEXT NOT NULL, label TEXT NOT NULL, digest TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, last_used_at INTEGER, revoked_at INTEGER
  )`);
  database.run(
    sql`CREATE INDEX IF NOT EXISTS mcp_tokens_owner ON mcp_tokens(username,created_at)`,
  );
  database.run(sql`CREATE TABLE IF NOT EXISTS mcp_admin_grants (
    token_id TEXT PRIMARY KEY REFERENCES mcp_tokens(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL
  )`);
  database.run(sql`CREATE TABLE IF NOT EXISTS mcp_cv_receipts (
    token_id TEXT NOT NULL REFERENCES mcp_admin_grants(token_id) ON DELETE CASCADE,
    application_id TEXT NOT NULL REFERENCES applications(id) ON DELETE CASCADE,
    PRIMARY KEY (token_id, application_id)
  )`);
  initialized.add(database);
  return database;
}

export type { McpScope } from "@/schemas/mcp/credential-form";
export type { McpAdminIdentity } from "@/schemas/mcp/identity";
export type McpCredential = {
  id: string;
  label: string;
  scope: McpScope;
  created_at: number;
  expires_at: number;
  last_used_at: number | null;
  revoked_at: number | null;
};
type TokenIdentity = { tokenId: string; username: string; expiresAt: number };
export type McpIdentity =
  | (TokenIdentity & { scope: "read" })
  | McpAdminIdentity;

export function listMcpTokens(username: string): McpCredential[] {
  return storage()
    .select({
      id: mcpTokens.id,
      label: mcpTokens.label,
      created_at: mcpTokens.created_at,
      expires_at: mcpTokens.expires_at,
      last_used_at: mcpTokens.last_used_at,
      revoked_at: mcpTokens.revoked_at,
      ownerId: mcpAdminGrants.userId,
    })
    .from(mcpTokens)
    .leftJoin(mcpAdminGrants, eq(mcpAdminGrants.tokenId, mcpTokens.id))
    .where(eq(mcpTokens.username, username))
    .orderBy(desc(mcpTokens.created_at))
    .all()
    .map<McpCredential>(({ ownerId, ...credential }) => ({
      ...credential,
      scope: ownerId === null ? "read" : "admin",
    }));
}

const digestToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

const { user, session } = authSchema;
type TokenOwner = Pick<
  typeof user.$inferSelect,
  "id" | "role" | "banned" | "username"
>;
function managedAdmin(owner: TokenOwner | undefined, username: string) {
  return (
    !!owner &&
    !owner.banned &&
    owner.role.split(",").includes("admin") &&
    (owner.username ?? owner.id) === username
  );
}

function ownerAccess(username: string): "managed" | "legacy" | null {
  const owner = db()
    .select({
      id: user.id,
      username: user.username,
      role: user.role,
      banned: user.banned,
    })
    .from(user)
    .where(
      or(
        eq(user.username, username),
        and(isNull(user.username), eq(user.id, username)),
      ),
    )
    .get();
  if (owner) return managedAdmin(owner, username) ? "managed" : null;
  return username === process.env.ADMIN_USERNAME ? "legacy" : null;
}

function persistToken(
  username: string,
  name: string,
  now: number,
  administrator?: string,
) {
  const label = name.trim();
  if (!label || label.length > 80)
    throw Error("Escribí un nombre de hasta 80 caracteres.");
  const token = "e3f_" + randomBytes(32).toString("hex");
  const access = administrator ? "managed" : ownerAccess(username);
  const digest =
    access === "managed"
      ? digestToken(token)
      : access === "legacy"
        ? adminSessionKey(token)
        : null;
  if (!digest) throw Error("Usuario inválido.");
  const database = storage();
  auditMutation(database, username, "mcp.create", () => {
    const id = randomUUID();
    database
      .insert(mcpTokens)
      .values({
        id,
        username,
        label,
        digest,
        created_at: now,
        expires_at: now + tokenLifetimeDays * 86400000,
      })
      .run();
    if (administrator)
      database
        .insert(mcpAdminGrants)
        .values({ tokenId: id, userId: administrator })
        .run();
  });
  return token;
}

export function issueMcpToken(
  username: string,
  name: string,
  now = Date.now(),
) {
  return persistToken(username, name, now);
}

export function issueAdminMcpToken(
  admin: AdminIdentity,
  name: string,
  now = Date.now(),
) {
  const owner = db()
    .select({
      id: user.id,
      username: user.username,
      role: user.role,
      banned: user.banned,
    })
    .from(user)
    .innerJoin(session, eq(session.userId, user.id))
    .where(
      and(
        eq(user.id, admin.userId),
        eq(session.id, admin.sessionId),
        gt(session.expiresAt, new Date(now)),
        isNull(session.impersonatedBy),
      ),
    )
    .get();
  if (!managedAdmin(owner, admin.username))
    throw Error("La sesión administrativa ya no está disponible.");
  return persistToken(admin.username, name, now, admin.userId);
}

export function revokeMcpToken(username: string, id: string, now = Date.now()) {
  const database = storage();
  return auditMutation(database, username, "mcp.revoke", () => {
    const revoked =
      database
        .update(mcpTokens)
        .set({ revoked_at: now })
        .where(
          and(
            eq(mcpTokens.username, username),
            eq(mcpTokens.id, id),
            isNull(mcpTokens.revoked_at),
            gt(mcpTokens.expires_at, now),
          ),
        )
        .run().changes !== 0;
    if (revoked)
      database.delete(mcpCvReceipts).where(eq(mcpCvReceipts.tokenId, id)).run();
    return revoked;
  });
}

export function isActiveMcpAdmin(admin: McpAdminIdentity, now = Date.now()) {
  const owner = storage()
    .select({
      id: user.id,
      username: user.username,
      role: user.role,
      banned: user.banned,
    })
    .from(mcpTokens)
    .innerJoin(mcpAdminGrants, eq(mcpAdminGrants.tokenId, mcpTokens.id))
    .innerJoin(user, eq(user.id, mcpAdminGrants.userId))
    .where(
      and(
        eq(mcpTokens.id, admin.tokenId),
        eq(mcpTokens.username, admin.username),
        eq(user.id, admin.userId),
        isNull(mcpTokens.revoked_at),
        gt(mcpTokens.expires_at, now),
      ),
    )
    .get();
  return managedAdmin(owner, admin.username);
}

export function authenticateMcpToken(
  token: string,
  now = Date.now(),
): McpIdentity | null {
  if (!/^e3f_[a-f0-9]{64}$/.test(token)) return null;
  const database = storage();
  const find = (digest: string) =>
    database
      .select({
        id: mcpTokens.id,
        username: mcpTokens.username,
        expiresAt: mcpTokens.expires_at,
        userId: mcpAdminGrants.userId,
      })
      .from(mcpTokens)
      .leftJoin(mcpAdminGrants, eq(mcpAdminGrants.tokenId, mcpTokens.id))
      .where(
        and(
          eq(mcpTokens.digest, digest),
          isNull(mcpTokens.revoked_at),
          gt(mcpTokens.expires_at, now),
        ),
      )
      .get();
  const current = find(digestToken(token));
  const legacyDigest = current ? null : adminSessionKey(token);
  const legacy = legacyDigest ? find(legacyDigest) : null;
  const row = current ?? legacy;
  if (!row || (legacy && legacy.username !== process.env.ADMIN_USERNAME))
    return null;

  const tokenIdentity = {
    tokenId: row.id,
    username: row.username,
    expiresAt: row.expiresAt,
  };
  const identity: McpIdentity =
    row.userId === null
      ? { ...tokenIdentity, scope: "read" }
      : { ...tokenIdentity, scope: "admin", userId: row.userId };
  if (
    identity.scope === "admin"
      ? !isActiveMcpAdmin(identity, now)
      : !ownerAccess(row.username)
  )
    return null;

  const used = database
    .update(mcpTokens)
    .set({ last_used_at: now })
    .where(
      and(
        eq(mcpTokens.id, row.id),
        isNull(mcpTokens.revoked_at),
        gt(mcpTokens.expires_at, now),
      ),
    )
    .run();
  return used.changes ? identity : null;
}
