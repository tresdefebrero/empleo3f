// Audit snapshots include only the fields listed here. Keep contact details, CVs and credentials out of SQL audit functions.
export const definitions = [
  {
    table: "mcp_tokens",
    kind: "mcp",
    fields: {
      created_at: "$.created_at",
      expires_at: "$.expires_at",
      revoked_at: "$.revoked_at",
    },
  },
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
      offer_id: "$.offer_id",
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
