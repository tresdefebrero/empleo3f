import { tokenLifetimeDays } from "@/constants/mcp";

export { tokenLifetimeDays } from "@/constants/mcp";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { mcpTokens } from "@/lib/data/schema";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { authSchema } from "@/lib/auth/schema";
import { adminSessionKey } from "@/lib/auth/admin-auth";
import { auditMutation } from "@/lib/admin/admin-audit";
import { db } from "@/lib/data/db";

const initialized = new WeakSet<ReturnType<typeof db>>();
function storage() {
  const database = db();
  if (initialized.has(database)) return database;
  database.$client.exec(`CREATE TABLE IF NOT EXISTS mcp_tokens (
    id TEXT PRIMARY KEY, username TEXT NOT NULL, label TEXT NOT NULL, digest TEXT NOT NULL UNIQUE,
    created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL, last_used_at INTEGER, revoked_at INTEGER
  ); CREATE INDEX IF NOT EXISTS mcp_tokens_owner ON mcp_tokens(username,created_at)`);
  initialized.add(database);
  return database;
}
export type McpCredential = {
  id: string;
  label: string;
  created_at: number;
  expires_at: number;
  last_used_at: number | null;
  revoked_at: number | null;
};
export function listMcpTokens(username: string) {
  return storage()
    .select({
      id: mcpTokens.id,
      label: mcpTokens.label,
      created_at: mcpTokens.created_at,
      expires_at: mcpTokens.expires_at,
      last_used_at: mcpTokens.last_used_at,
      revoked_at: mcpTokens.revoked_at,
    })
    .from(mcpTokens)
    .where(eq(mcpTokens.username, username))
    .orderBy(desc(mcpTokens.created_at))
    .all()
    .map((row) => ({ ...row })) as McpCredential[];
}
const digestToken = (token: string) =>
  createHash("sha256").update(token).digest("hex");

function ownerAccess(username: string): "managed" | "legacy" | null {
  const user = authSchema.user;
  const owner = db()
    .select({ role: user.role, banned: user.banned })
    .from(user)
    .where(eq(user.username, username))
    .get();
  if (owner)
    return !owner.banned && owner.role.split(",").includes("admin")
      ? "managed"
      : null;
  return username === process.env.ADMIN_USERNAME ? "legacy" : null;
}

export function issueMcpToken(
  username: string,
  name: string,
  now = Date.now(),
) {
  const label = name.trim();
  if (!label || label.length > 80)
    throw Error("Escribí un nombre de hasta 80 caracteres.");
  const token = "e3f_" + randomBytes(32).toString("hex");
  const access = ownerAccess(username);
  const digest =
    access === "managed"
      ? digestToken(token)
      : access === "legacy"
        ? adminSessionKey(token)
        : null;
  if (!digest) throw Error("Usuario inválido.");
  const database = storage();
  auditMutation(database, username, "mcp.create", () => {
    database
      .insert(mcpTokens)
      .values({
        id: randomUUID(),
        username: username,
        label: label,
        digest: digest,
        created_at: now,
        expires_at: now + tokenLifetimeDays * 86400000,
      })
      .run();
  });
  return token;
}
export function revokeMcpToken(username: string, id: string, now = Date.now()) {
  const database = storage();
  return auditMutation(
    database,
    username,
    "mcp.revoke",
    () =>
      Number(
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
          .run().changes,
      ) === 1,
  );
}
export function authenticateMcpToken(
  token: string,
  now = Date.now(),
): { username: string } | null {
  if (!/^e3f_[a-f0-9]{64}$/.test(token)) return null;
  const database = storage();
  const find = (digest: string) =>
    database
      .select({ id: mcpTokens.id, username: mcpTokens.username })
      .from(mcpTokens)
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
  if (
    !row ||
    (legacy && legacy.username !== process.env.ADMIN_USERNAME) ||
    !ownerAccess(row.username)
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
  return used.changes ? { username: row.username } : null;
}
