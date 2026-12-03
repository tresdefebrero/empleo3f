import { createHash, randomUUID } from "node:crypto";
import type { DatabaseSync } from "node:sqlite";
import { transaction } from "./sqlite-transaction";

export function setupAudit(database: DatabaseSync) {
  database.exec(`CREATE TABLE IF NOT EXISTS admin_audit(
 id INTEGER PRIMARY KEY, group_id TEXT NOT NULL, occurred_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%d %H:%M:%f','now')),
 actor TEXT NOT NULL, action TEXT NOT NULL, entity_type TEXT NOT NULL, entity_id TEXT NOT NULL,
 before_json TEXT, after_json TEXT);
 CREATE INDEX IF NOT EXISTS audit_by_event ON admin_audit(occurred_at DESC,id DESC);
 CREATE INDEX IF NOT EXISTS audit_by_group ON admin_audit(group_id,id);
 CREATE INDEX IF NOT EXISTS audit_by_entity ON admin_audit(entity_type,entity_id,id);`);
}
export function recordAuditAccess(
  database: DatabaseSync,
  event: {
    actor: string;
    action: string;
    entityType: string;
    entityId?: string;
    groupId?: string;
  },
) {
  if (!event.actor.trim()) throw Error("Falta el usuario de auditoría.");
  setupAudit(database);
  database
    .prepare(
      "INSERT INTO admin_audit(group_id,actor,action,entity_type,entity_id) VALUES(?,?,?,?,?)",
    )
    .run(
      event.groupId || randomUUID(),
      event.actor,
      event.action,
      event.entityType,
      event.entityId ?? "",
    );
}

const installed = new WeakSet<DatabaseSync>();
// Expressions use only explicitly listed columns. Contact details, application answers, CVs,
// delivery recipients and credentials are never passed to SQLite audit functions.
const definitions = [
  {
    table: "jobs",
    kind: "job",
    fields: {
      title: "audit_caption($.title)",
      location: "audit_caption($.location)",
      description: "audit_caption($.description)",
      source: "audit_fingerprint($.source)",
      source_url: "audit_fingerprint($.source_url)",
      fields: "audit_fields($.fields)",
      status: "$.status",
      publication: "$.publication",
      revision: "$.revision",
    },
  },
  {
    table: "job_publications",
    kind: "publication",
    fields: { job_id: "$.job_id", created_at: "$.created_at" },
  },
  {
    table: "applications",
    kind: "application",
    fields: {
      job_id: "$.job_id",
      reviewed_at: "$.reviewed_at",
      dismissed_at: "$.dismissed_at",
    },
  },
  {
    table: "proposals",
    kind: "proposal",
    fields: {
      kind: "$.kind",
      status: "$.status",
      reviewed_at: "$.reviewed_at",
      has_note: "CASE WHEN length($.review_note)>0 THEN 1 ELSE 0 END",
    },
  },
  {
    table: "application_email_queue",
    kind: "application_email",
    fields: { application_id: "$.application_id" },
  },
  {
    table: "newsletter_schedule",
    kind: "newsletter",
    fields: { frequency: "$.frequency" },
  },
] as const;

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

function activateTriggers(database: DatabaseSync) {
  if (!installed.has(database)) {
    database.function("audit_fingerprint", { deterministic: true }, (value) =>
      value == null
        ? null
        : createHash("sha256").update(String(value)).digest("hex"),
    );
    database.function("audit_caption", { deterministic: true }, (value) =>
      redactEditorial(String(value ?? "")),
    );
    database.function("audit_fields", { deterministic: true }, (value) => {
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
    });
    installed.add(database);
  }
  database.exec(
    "CREATE TEMP TABLE IF NOT EXISTS audit_context(group_id TEXT PRIMARY KEY,actor TEXT,action TEXT)",
  );
  const available = new Set(
    database
      .prepare("SELECT name FROM sqlite_schema WHERE type='table'")
      .all()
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
      database.exec(`CREATE TEMP TRIGGER IF NOT EXISTS audit_${table}_${operation} AFTER ${operation} ON main.${table}
       WHEN EXISTS(SELECT 1 FROM audit_context) AND ${before} IS NOT ${after}
       BEGIN INSERT INTO admin_audit(group_id,actor,action,entity_type,entity_id,before_json,after_json)
       SELECT group_id,actor,action,'${kind}',${id},${before},${after} FROM audit_context; END`);
    }
  }
}
export function auditMutation<T>(
  database: DatabaseSync,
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
      .prepare("INSERT INTO audit_context VALUES(?,?,?)")
      .run(group, actor, action);
    const result = work();
    database.prepare("DELETE FROM audit_context WHERE group_id=?").run(group);
    return result;
  });
}
