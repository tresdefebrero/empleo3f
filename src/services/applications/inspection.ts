import { and, eq, exists, sql } from "drizzle-orm";
import { authCvReceipts } from "@/services/applications/schema/auth-cv-receipt";
import { authSessions } from "@/services/auth/schema/session";
import { db, type Database } from "@/services/database/connection";
import { applications } from "@/services/applications/schema/application";
import { transaction } from "@/services/database/transaction";
import type { AdminIdentity } from "@/lib/auth/session";
import { mcpCvReceipts } from "@/services/mcp/schema/cv-receipt";
import { auditMutation } from "@/services/audit/admin-audit";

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
  | { channel: "mcp"; username: string; tokenId: string };

function receiptFor(database: Database, access: ReviewAccess) {
  if ("channel" in access) {
    return database
      .select({ applicationId: mcpCvReceipts.applicationId })
      .from(mcpCvReceipts)
      .where(
        and(
          eq(mcpCvReceipts.applicationId, applications.id),
          eq(mcpCvReceipts.tokenId, access.tokenId),
        ),
      );
  }
  return database
    .select({ applicationId: authCvReceipts.applicationId })
    .from(authCvReceipts)
    .where(
      and(
        eq(authCvReceipts.applicationId, applications.id),
        eq(authCvReceipts.sessionId, access.sessionId),
      ),
    );
}

function state(
  database: Database,
  id: string,
  access: ReviewAccess,
) {
  return database
    .select({
      reviewed_at: applications.reviewed_at,
      dismissed_at: applications.dismissed_at,
      has_cv: sql`length(${applications.cv}) > 0`.mapWith(Boolean),
      downloaded: exists(receiptFor(database, access)),
    })
    .from(applications)
    .where(eq(applications.id, id))
    .get();
}

export function applicationDetail(
  id: string,
  access: ReviewAccess,
  full: boolean,
) {
  const database = db();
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
      const flags = state(database, id, access);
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
    const row = database
      .select({ cv: applications.cv })
      .from(applications)
      .where(and(eq(applications.id, id), sql`length(${applications.cv}) > 0`))
      .get();
    if (!row) return null;
    if ("channel" in access) {
      database
        .insert(mcpCvReceipts)
        .values({ tokenId: access.tokenId, applicationId: id })
        .onConflictDoNothing()
        .run();
    } else {
      const receipt = database
        .select({
          sessionId: authSessions.id,
          applicationId: sql<string>`${id}`.as("application_id"),
        })
        .from(authSessions)
        .where(eq(authSessions.id, access.sessionId));
      database
        .insert(authCvReceipts)
        .select(receipt)
        .onConflictDoNothing()
        .run();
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
    const flags = state(database, id, access);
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
          access.username,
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
