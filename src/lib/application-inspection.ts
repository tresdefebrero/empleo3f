import { and, eq, sql } from "drizzle-orm";
import { applications } from "./schema";
import { db, transaction } from "./db";
import { adminSessionKey, authenticatedAdmin } from "./admin-auth";
import { auditMutation } from "./admin-audit";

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
function state(id: string, session: string) {
  return db().get(sql`SELECT reviewed_at,dismissed_at,length(cv)>0 has_cv,
 EXISTS(SELECT 1 FROM application_cv_receipts WHERE application_id=applications.id AND session_hash=${session}) downloaded
 FROM applications WHERE id=${id}`);
}
export function applicationDetail(id: string, token: string, full: boolean) {
  const database = db();
  const actor = authenticatedAdmin(token),
    session = adminSessionKey(token);
  if (!actor || !session) return null;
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
      const flags = state(id, session);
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
        reviewedAt: flags.reviewed_at,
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

export function readApplicationCv(id: string, token: string) {
  const database = db();
  return transaction(database, () => {
    const actor = authenticatedAdmin(token),
      session = adminSessionKey(token);
    if (!actor || !session) return null;
    const row = database
      .select({ cv: applications.cv })
      .from(applications)
      .where(and(eq(applications.id, id), sql`length(${applications.cv}) > 0`))
      .get();
    if (!row) return null;
    database.run(
      sql`INSERT OR IGNORE INTO application_cv_receipts(session_hash,application_id) VALUES(${session},${id})`,
    );
    return new Uint8Array(row.cv as Uint8Array);
  });
}

export function setApplicationReview(
  id: string,
  token: string,
  reviewed: boolean,
) {
  const database = db();
  return transaction(database, () => {
    const actor = authenticatedAdmin(token),
      session = adminSessionKey(token);
    if (!actor || !session)
      return { status: 401, error: "Iniciá sesión." } as const;
    const flags = state(id, session);
    if (!flags)
      return { status: 404, error: "Postulación no encontrada." } as const;
    if (flags.dismissed_at)
      return {
        status: 409,
        error: "Restaurá la postulación antes de cambiar su revisión.",
      } as const;
    if (reviewed && !flags.reviewed_at && (!flags.downloaded || !flags.has_cv))
      return {
        status: 409,
        error:
          "Descargá el CV de esta postulación antes de marcarla como revisada.",
      } as const;
    const changed = !!flags.reviewed_at !== reviewed;
    const reviewedAt = changed
      ? auditMutation(
          database,
          actor,
          reviewed ? "application.review" : "application.unreview",
          () =>
            database
              .update(applications)
              .set({ reviewed_at: reviewed ? sql`CURRENT_TIMESTAMP` : null })
              .where(eq(applications.id, id))
              .returning({ reviewed_at: applications.reviewed_at })
              .get()!.reviewed_at,
        )
      : flags.reviewed_at;
    return {
      status: 200,
      reviewed,
      reviewedAt,
      changed,
      canReview: !!flags.downloaded && !!flags.has_cv,
    } as const;
  });
}
