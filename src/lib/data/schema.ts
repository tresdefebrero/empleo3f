import { desc, sql } from "drizzle-orm";
import {
  check,
  customType,
  index,
  integer,
  primaryKey,
  sqliteTable,
  sqliteView,
  text,
  unique,
} from "drizzle-orm/sqlite-core";

const bytes = customType<{ data: Uint8Array; driverData: Uint8Array }>({
  dataType: () => "blob",
});

export const apiRateLimits = sqliteTable(
  "api_rate_limits",
  {
    key: text().notNull(),
    expires: integer().notNull(),
    count: integer().notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.key, table.expires] }),
    index("api_rate_limit_expiry").on(table.expires),
  ],
);

export const appMeta = sqliteTable("app_meta", {
  key: text().primaryKey(),
  value: text().notNull(),
});

export const jobs = sqliteTable(
  "jobs",
  {
    id: text().primaryKey(),
    title: text().notNull(),
    description: text().notNull(),
    location: text().notNull(),
    source: text().notNull(),
    status: text({ enum: ["open", "closed", "unverified"] }).notNull(),
    publication: text({ enum: ["published", "draft", "archived"] })
      .notNull()
      .default("published"),
    fields: text().notNull(),
    source_url: text(),
    fields_complete: integer().notNull().default(1),
    revision: integer().notNull().default(1),
    created_at: text()
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    check(
      "jobs_status_check",
      sql`${table.status} IN ('open','closed','unverified')`,
    ),
    check(
      "jobs_publication_check",
      sql`${table.publication} IN ('published','draft','archived')`,
    ),
    index("jobs_publication").on(table.publication, desc(table.created_at)),
  ],
);

export const jobPublications = sqliteTable(
  "job_publications",
  {
    id: integer().primaryKey(),
    job_id: text(),
    title: text(),
    created_at: text().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    index("job_publications_latest").on(table.job_id, desc(table.id)),
    index("digest_publication_cutoff").on(table.created_at, table.id),
  ],
);

export const proposals = sqliteTable(
  "proposals",
  {
    id: text().primaryKey(),
    kind: text({ enum: ["empleo", "habilidad"] }).notNull(),
    title: text().notNull(),
    payload: text().notNull(),
    status: text({ enum: ["pending", "approved", "rejected"] })
      .notNull()
      .default("pending"),
    review_note: text().notNull().default(""),
    reviewed_at: text(),
    created_at: text()
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    check("proposals_kind_check", sql`${table.kind} IN ('empleo','habilidad')`),
    check(
      "proposals_status_check",
      sql`${table.status} IN ('pending','approved','rejected')`,
    ),
    index("proposals_queue").on(table.status, desc(table.created_at)),
  ],
);

export const applications = sqliteTable(
  "applications",
  {
    id: text().primaryKey(),
    job_id: text().references(() => jobs.id, { onDelete: "set null" }),
    job_key: text().notNull(),
    job_title: text().notNull(),
    name: text().notNull(),
    email: text().notNull(),
    phone: text().notNull(),
    answers: text().notNull(),
    cv: bytes().notNull(),
    created_at: text()
      .notNull()
      .default(sql`CURRENT_TIMESTAMP`),
    reviewed_at: text(),
    dismissed_at: text(),
  },
  (table) => [
    unique().on(table.job_key, table.email),
    index("applications_new")
      .on(desc(table.created_at))
      .where(sql`${table.reviewed_at} IS NULL`),
    index("applications_by_job").on(table.job_id, desc(table.created_at)),
  ],
);

export const adminSessions = sqliteTable("admin_sessions", {
  token_hash: text().primaryKey(),
  expires: integer().notNull(),
});

export const applicationCvReceipts = sqliteTable(
  "application_cv_receipts",
  {
    session_hash: text()
      .notNull()
      .references(() => adminSessions.token_hash, { onDelete: "cascade" }),
    application_id: text()
      .notNull()
      .references(() => applications.id, { onDelete: "cascade" }),
  },
  (table) => [
    primaryKey({ columns: [table.session_hash, table.application_id] }),
  ],
);

export const loginFailures = sqliteTable("login_failures", {
  scope: text().primaryKey(),
  count: integer().notNull(),
  since: integer().notNull(),
});

export const adminSessionDetails = sqliteTable(
  "admin_session_details",
  {
    token_hash: text()
      .primaryKey()
      .references(() => adminSessions.token_hash, { onDelete: "cascade" }),
    username: text().notNull(),
    credential_scope: text().notNull(),
    login_at: integer().notNull(),
    last_seen: integer().notNull(),
    user_agent: text(),
    client_ip: text(),
    client_location: text(),
  },
  (table) => [
    index("admin_session_owner").on(
      table.username,
      table.credential_scope,
      desc(table.last_seen),
    ),
  ],
);

export const adminLoginTimes = sqliteTable("admin_login_times", {
  username: text().primaryKey(),
  last_login: integer().notNull(),
});

export const proposalSubmissionQueue = sqliteTable(
  "proposal_submission_queue",
  {
    id: text().primaryKey(),
    payload: text(),
    recipient_hash: text().notNull(),
  },
  (table) => [index("proposal_recipient").on(table.recipient_hash)],
);

export const proposalConfirmationMail = sqliteTable(
  "proposal_confirmation_mail",
  {
    digest: text().primaryKey(),
    proposal_id: text()
      .notNull()
      .references(() => proposalSubmissionQueue.id),
    issued: integer().notNull(),
    expires: integer().notNull(),
    secret: text(),
    consumed_at: integer(),
    available: integer().notNull().default(0),
    attempts: integer().notNull().default(0),
    lease: text(),
  },
  (table) => [
    index("proposal_mail_expiry").on(table.proposal_id, table.expires),
    index("proposal_mail_ready")
      .on(table.available)
      .where(sql`${table.secret} IS NOT NULL`),
  ],
);

export const adminAudit = sqliteTable(
  "admin_audit",
  {
    id: integer().primaryKey(),
    group_id: text().notNull(),
    occurred_at: text()
      .notNull()
      .default(sql`(strftime('%Y-%m-%d %H:%M:%f','now'))`),
    actor: text().notNull(),
    action: text().notNull(),
    entity_type: text().notNull(),
    entity_id: text().notNull(),
    before_json: text(),
    after_json: text(),
  },
  (table) => [
    index("audit_by_event").on(desc(table.occurred_at), desc(table.id)),
    index("audit_by_group").on(table.group_id, table.id),
    index("audit_by_entity").on(table.entity_type, table.entity_id, table.id),
  ],
);

export const mcpTokens = sqliteTable(
  "mcp_tokens",
  {
    id: text().primaryKey(),
    username: text().notNull(),
    label: text().notNull(),
    digest: text().notNull().unique(),
    created_at: integer().notNull(),
    expires_at: integer().notNull(),
    last_used_at: integer(),
    revoked_at: integer(),
  },
  (table) => [index("mcp_tokens_owner").on(table.username, table.created_at)],
);

export const assistantVisitors = sqliteTable(
  "assistant_visitors",
  {
    token_hash: text().primaryKey(),
    used: integer().notNull().default(0),
    expires: integer().notNull(),
  },
  (table) => [index("assistant_visitor_expiry").on(table.expires)],
);

export const assistantAnswers = sqliteTable("assistant_answers", {
  key: text().primaryKey(),
  answer: text().notNull(),
});

export const assistantQueryTimes = sqliteTable(
  "assistant_query_times",
  {
    visitor_id: text().notNull(),
    asked_at: integer().notNull(),
  },
  (table) => [
    index("assistant_query_window").on(table.visitor_id, table.asked_at),
    index("assistant_query_expiry").on(table.asked_at),
  ],
);

export const subscribers = sqliteTable("subscribers", {
  id: integer().primaryKey({ autoIncrement: true }),
  email: text().notNull().unique(),
  verified: integer().notNull().default(0),
  confirmation: text(),
  requested_at: integer().notNull(),
  unsubscribe: text().notNull(),
  after_publication: integer().notNull().default(0),
});

export const subscriberPreferences = sqliteTable("subscriber_preferences", {
  subscriber: integer()
    .primaryKey()
    .references(() => subscribers.id, { onDelete: "cascade" }),
  active: text().notNull().default("[]"),
  pending: text().notNull().default("[]"),
});

export const mailOutbox = sqliteTable(
  "mail_outbox",
  {
    id: integer().primaryKey({ autoIncrement: true }),
    subscriber: integer().references(() => subscribers.id, {
      onDelete: "cascade",
    }),
    kind: text().notNull(),
    event: integer().notNull(),
    secret: text(),
    available: integer().notNull().default(0),
    attempts: integer().notNull().default(0),
    lease: text(),
    sent: integer().notNull().default(0),
  },
  (table) => [unique().on(table.subscriber, table.kind, table.event)],
);

export const localMail = sqliteTable("local_mail", {
  id: text().primaryKey(),
  recipient: text(),
  subject: text(),
  body: text(),
});

export const localMailReports = sqliteTable("local_mail_reports", {
  id: text().primaryKey(),
  html: text().notNull(),
  pdf: bytes().notNull(),
});

export const newsletterSchedule = sqliteTable(
  "newsletter_schedule",
  {
    id: integer().primaryKey(),
    frequency: text({ enum: ["daily", "weekly"] }).notNull(),
    last_slot: integer().notNull(),
  },
  (table) => [
    check("newsletter_schedule_id_check", sql`${table.id}=1`),
    check(
      "newsletter_schedule_frequency_check",
      sql`${table.frequency} IN ('daily','weekly')`,
    ),
  ],
);

export const applicationEmailQueue = sqliteTable(
  "application_email_queue",
  {
    id: text().primaryKey(),
    application_id: text()
      .notNull()
      .references(() => applications.id),
    recipient: text().notNull(),
    available: integer().notNull().default(0),
    attempts: integer().notNull().default(0),
    lease: text(),
    sent_at: text(),
  },
  (table) => [
    index("application_email_pending")
      .on(table.available)
      .where(sql`${table.sent_at} IS NULL`),
  ],
);

export const adminChanges = sqliteView("admin_changes", {
  id: integer().notNull(),
  group_id: text().notNull(),
  occurred_at: text().notNull(),
  actor: text().notNull(),
  action: text().notNull(),
  entity_type: text().notNull(),
  entity_id: text().notNull(),
  before_json: text(),
  after_json: text(),
}).existing();
