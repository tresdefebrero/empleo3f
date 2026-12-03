import { and, eq, sql } from "drizzle-orm";
import { applications } from "@/lib/data/schema";
import { db, transaction } from "@/lib/data/db";
import { adminSessionKey, authenticatedAdmin } from "@/lib/auth/admin-auth";
import type { AdminIdentity } from "@/lib/auth/session";
import { mcpCvReceipts } from "@/lib/mcp/schema";
import { auditMutation } from "@/lib/admin/admin-audit";

type Answer = { label: string; answer: string | string[] };
function summary(answers: Answer[]) {
  const candidates = answers.filter(
    ({ label, answer }) =>
      answer.length > 0 &&
      !/(?:nombre|apellido|e-?mail|correo|tel[eé]fono|celular|documento|\bdni\b|nacimiento|domicilio|direcci[oó]n)/i.test(
        label,
      ),
  );
  const priority = (label: string) =>
    /experiencia|disponibilidad|formaci[oó]n|herramienta|manejo|conocimiento|licencia|certificaci[oó]n/i.test(
      label,
    )
      ? 0
      : 1;
  const excerpt = (value: string) =>
    value.length > 180 ? value.slice(0, 179) + "…" : value;
  return candidates
    .sort((a, b) => priority(a.label) - priority(b.label))
    .slice(0, 4)
    .map(({ label, answer }) => ({
      label,
      answer:
        typeof answer === "string"
          ? excerpt(answer)
          : answer.slice(0, 4).map(excerpt),
    }));
}
type ReviewAccess =
  | AdminIdentity
  | { channel: "mcp"; username: string; tokenId: string }
  | string;

function reviewAccess(access: ReviewAccess) {
  if (typeof access !== "string") {
    return "channel" in access
      ? {
          actor: access.username,
          session: access.tokenId,
          channel: "mcp" as const,
        }
      : {
          actor: access.username,
          session: access.sessionId,
          channel: "browser" as const,
        };
  }
  const actor = authenticatedAdmin(access),
    session = adminSessionKey(access);
  return actor && session
    ? { actor, session, channel: "legacy" as const }
    : null;
}

function state(
  id: string,
  access: NonNullable<ReturnType<typeof reviewAccess>>,
) {
  let receipt;
  switch (access.channel) {
    case "mcp":
      receipt = sql`SELECT 1 FROM ${mcpCvReceipts} WHERE ${mcpCvReceipts.applicationId}=${applications.id} AND ${mcpCvReceipts.tokenId}=${access.session}`;
      break;
    case "legacy":
      receipt = sql`SELECT 1 FROM application_cv_receipts WHERE application_id=applications.id AND session_hash=${access.session}`;
      break;
    case "browser":
      receipt = sql`SELECT 1 FROM auth_cv_receipts WHERE application_id=applications.id AND session_id=${access.session}`;
      break;
  }

  return db().get(sql`SELECT reviewed_at,dismissed_at,length(cv)>0 has_cv,
 EXISTS(${receipt}) downloaded
 FROM applications WHERE id=${id}`);
}
export function applicationDetail(
  id: string,
  access: ReviewAccess,
  full: boolean,
) {
  const database = db();
  const identity = reviewAccess(access);
  if (!identity) return null;
  return transaction(
    database,
    () => {
      const row = database
        .select({
          id: applications.id,
          job_id: applications.job_id,
          job_title: applications.job_title,
          name: applications.name,
          email: applications.email,
          phone: applications.phone,
          created_at: applications.created_at,
          answers: applications.answers,
        })
        .from(applications)
        .where(eq(applications.id, id))
        .get();
      const flags = state(id, identity);
      if (!row || !flags) return null;
      const answers: Answer[] = JSON.parse(String(row.answers));
      return {
        id,
        name: String(row.name),
        email: String(row.email),
        phone: String(row.phone),
        jobId: row.job_id,
        jobTitle: String(row.job_title),
        createdAt: row.created_at,
        reviewed: !!flags.reviewed_at,
        reviewedAt: flags.reviewed_at ? String(flags.reviewed_at) : null,
        dismissed: !!flags.dismissed_at,
        hasCV: !!flags.has_cv,
        canReview: !!flags.downloaded && !!flags.has_cv && !flags.dismissed_at,
        cvUrl: flags.has_cv ? "/api/admin/cv/" + encodeURIComponent(id) : null,
        answers: full ? answers : summary(answers),
        answerCount: answers.length,
      };
    },
    "read",
  );
}

export function readApplicationCv(id: string, access: ReviewAccess) {
  const database = db();
  return transaction(database, () => {
    const identity = reviewAccess(access);
    if (!identity) return null;
    const row = database
      .select({ cv: applications.cv })
      .from(applications)
      .where(and(eq(applications.id, id), sql`length(${applications.cv}) > 0`))
      .get();
    if (!row) return null;
    switch (identity.channel) {
      case "mcp":
        database
          .insert(mcpCvReceipts)
          .values({ tokenId: identity.session, applicationId: id })
          .onConflictDoNothing()
          .run();
        break;
      case "legacy":
        database.run(
          sql`INSERT OR IGNORE INTO application_cv_receipts(session_hash,application_id) VALUES(${identity.session},${id})`,
        );
        break;
      case "browser":
        database.run(
          sql`INSERT INTO auth_cv_receipts(session_id,application_id) SELECT id,${id} FROM auth_sessions WHERE id=${identity.session} ON CONFLICT DO NOTHING`,
        );
        break;
    }
    return new Uint8Array(row.cv as Uint8Array);
  });
}

export function setApplicationReview(
  id: string,
  access: ReviewAccess,
  reviewed: boolean,
) {
  const database = db();
  return transaction(database, () => {
    const identity = reviewAccess(access);
    if (!identity) return { status: 401, error: "sessionRequired" } as const;
    const flags = state(id, identity);
    if (!flags) return { status: 404, error: "notFound" } as const;
    if (flags.dismissed_at)
      return {
        status: 409,
        error: "restoreBeforeReview",
      } as const;
    if (reviewed && !flags.reviewed_at && (!flags.downloaded || !flags.has_cv))
      return {
        status: 409,
        error: "downloadBeforeReview",
      } as const;
    const changed = !!flags.reviewed_at !== reviewed;
    const reviewedAt = changed
      ? auditMutation(
          database,
          identity.actor,
          reviewed ? "application.review" : "application.unreview",
          () =>
            database
              .update(applications)
              .set({ reviewed_at: reviewed ? sql`CURRENT_TIMESTAMP` : null })
              .where(eq(applications.id, id))
              .returning({ reviewed_at: applications.reviewed_at })
              .get()!.reviewed_at,
        )
      : flags.reviewed_at
        ? String(flags.reviewed_at)
        : null;
    return {
      status: 200,
      reviewed,
      reviewedAt,
      changed,
      canReview: !!flags.downloaded && !!flags.has_cv,
    } as const;
  });
}
