import { definitions } from "@/constants/admin/audit";

import { eq, sql } from "drizzle-orm";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import { createHash, randomUUID } from "node:crypto";
import type { Database } from "@/lib/data/database";
import { transaction } from "@/lib/data/sqlite-transaction";

export function setupAudit(database: Database) {
  database.$client.exec(`CREATE TABLE IF NOT EXISTS admin_audit(
 id INTEGER PRIMARY KEY, group_id TEXT NOT NULL, occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%f','now')),
 actor TEXT NOT NULL, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL,
 before_json TEXT, after_json TEXT);
 CREATE INDEX IF NOT EXISTS audit_by_event ON admin_audit(occurred_at DESC,id DESC);
 CREATE INDEX IF NOT EXISTS audit_by_group ON admin_audit(group_id,id);
 CREATE INDEX IF NOT EXISTS audit_by_entity ON admin_audit(entity_type,entity_id,id);
 CREATE VIEW IF NOT EXISTS admin_changes AS SELECT * FROM admin_audit WHERE before_json IS NOT after_json;`);
}
const auditContext = sqliteTable("audit_context", {
  group_id: text().primaryKey(),
  actor: text(),
  action: text(),
});

const installed = new WeakSet<Database>();

function redactEditorial(value: string) {
  return value
    .replace(
      /-----BEGIN [^-]*PRIVATE KEY-----[\s\S]*?(?:-----END [^-]*PRIVATE KEY-----|$)/gi,
      "[privado]",
    )
    .replace(
      /\b(?:bearer\s+|(?:token|api[_ -]?key|clave|contrase[nñ]a|password|secret)\s*[:=]\s*)[^\s,;]+/gi,
      "[privado]",
    )
    .replace(
      /(?:https?:\/\/|www\.)\S+|[\p{L}\p{N}.+%_-]+@[\p{L}\p{N}.-]+\.[\p{L}]{2,}|(?:\+?\d[ \t().-]*){7,}|\b(?:[a-f0-9]{24,}|[a-z0-9_=-]{40,})\b/giu,
      "[privado]",
    );
}

function activateTriggers(database: Database) {
  if (!installed.has(database)) {
    database.$client.function(
      "audit_fingerprint",
      { deterministic: true },
      (value) =>
        value == null
          ? null
          : createHash("sha256").update(String(value)).digest("hex"),
    );
    database.$client.function(
      "audit_caption",
      { deterministic: true },
      (value) => redactEditorial(String(value ?? "")),
    );
    database.$client.function(
      "audit_fields",
      { deterministic: true },
      (value) => {
        try {
          const fields: unknown = JSON.parse(String(value));
          if (!Array.isArray(fields)) return "[formulario inválido]";
          return JSON.stringify(
            fields.map((field) => ({
              label: redactEditorial(String(field?.label ?? "")),
              type: redactEditorial(String(field?.type ?? "")),
              required: !!field?.required,
              ...(Array.isArray(field?.options)
                ? {
                    options: field.options.map((item: unknown) =>
                      redactEditorial(String(item)),
                    ),
                  }
                : {}),
            })),
          );
        } catch {
          return "[formulario inválido]";
        }
      },
    );
    installed.add(database);
  }
  database.$client.exec(
    "CREATE TEMP TABLE IF NOT EXISTS audit_context(group_id TEXT PRIMARY KEY,actor TEXT,action TEXT)",
  );
  const available = new Set(
    database
      .all(sql`SELECT name FROM sqlite_schema WHERE type='table'`)
      .map((r) => r.name),
  );
  for (const { table, kind, fields } of definitions) {
    if (!available.has(table)) continue;
    const snapshot = (row: "OLD" | "NEW") =>
      "json_object(" +
      Object.entries(fields)
        .map(([key, sql]) => "'" + key + "'," + sql.replaceAll("$", row))
        .join(",") +
      ")";
    for (const operation of ["INSERT", "UPDATE", "DELETE"]) {
      const before = operation === "INSERT" ? "NULL" : snapshot("OLD");
      const after = operation === "DELETE" ? "NULL" : snapshot("NEW");
      const id = operation === "DELETE" ? "OLD.id" : "NEW.id";
      database.$client
        .exec(`CREATE TEMP TRIGGER IF NOT EXISTS audit_${table}_${operation} AFTER ${operation} ON main.${table}
       WHEN EXISTS(SELECT 1 FROM audit_context) AND ${before} IS NOT ${after}
       BEGIN INSERT INTO admin_audit(group_id,actor,action,entity_type,entity_id,before_json,after_json)
       SELECT group_id,actor,action,'${kind}',${id},${before},${after} FROM audit_context; END`);
    }
  }
}
export function auditMutation<T>(
  database: Database,
  actor: string,
  action: string,
  work: () => T,
): T {
  if (!actor?.trim()) throw Error("Falta el usuario de auditoría.");
  return transaction(database, () => {
    setupAudit(database);
    activateTriggers(database);
    const group = randomUUID();
    database
      .insert(auditContext)
      .values({ group_id: group, actor, action })
      .run();
    const result = work();
    database.delete(auditContext).where(eq(auditContext.group_id, group)).run();
    return result;
  });
}
