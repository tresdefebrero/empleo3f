import { randomBytes, randomUUID } from "node:crypto";
import { adminSessionKey } from "./admin-auth";
import { auditMutation } from "./admin-audit";
import { db } from "./db";

export const tokenLifetimeDays = 90;
const initialized = new WeakSet<ReturnType<typeof db>>();
function storage() {
  const database = db();
  if (initialized.has(database)) return database;
  database.exec(`CREATE TABLE IF NOT EXISTS mcp_tokens (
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
    .prepare(
      "SELECT id,label,created_at,expires_at,last_used_at,revoked_at FROM mcp_tokens WHERE username=? ORDER BY created_at DESC",
    )
    .all(username)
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
      .prepare(
        "INSERT INTO mcp_tokens(id,username,label,digest,created_at,expires_at) VALUES (?,?,?,?,?,?)",
      )
      .run(
        randomUUID(),
        username,
        label,
        digest,
        now,
        now + tokenLifetimeDays * 86400000,
      );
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
          .prepare(
            "UPDATE mcp_tokens SET revoked_at=? WHERE username=? AND id=? AND revoked_at IS NULL AND expires_at>?",
          )
          .run(now, username, id, now).changes,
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
    .prepare(
      "UPDATE mcp_tokens SET last_used_at=? WHERE digest=? AND username=? AND revoked_at IS NULL AND expires_at>? RETURNING username",
    )
    .get(now, digest, process.env.ADMIN_USERNAME!, now);
  return row ? { username: String(row.username) } : null;
}
