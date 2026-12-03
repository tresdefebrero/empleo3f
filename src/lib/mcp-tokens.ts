import { tokenLifetimeDays } from "@/constants/mcp";

export { tokenLifetimeDays } from "@/constants/mcp";
import { and, desc, eq, gt, isNull } from "drizzle-orm";
import { mcpTokens } from "./schema";
import { randomBytes, randomUUID } from "node:crypto";
import { adminSessionKey } from "./admin-auth";
import { auditMutation } from "./admin-audit";
import { db } from "./db";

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
export function issueMcpToken(
  username: string,
  name: string,
  now = Date.now(),
) {
  const label = name.trim();
  if (!label || label.length > 80)
    throw Error("Escribí un nombre de hasta 80 caracteres.");
  const token = "e3f_" + randomBytes(32).toString("hex");
  const digest = adminSessionKey(token);
  if (!digest || username !== process.env.ADMIN_USERNAME)
    throw Error("Usuario inválido.");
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
  const digest = adminSessionKey(token);
  if (!digest) return null;
  const row = storage()
    .update(mcpTokens)
    .set({ last_used_at: now })
    .where(
      and(
        eq(mcpTokens.digest, digest),
        eq(mcpTokens.username, process.env.ADMIN_USERNAME!),
        isNull(mcpTokens.revoked_at),
        gt(mcpTokens.expires_at, now),
      ),
    )
    .returning({ username: mcpTokens.username })
    .get();
  return row ? { username: String(row.username) } : null;
}
