import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { count, eq, isNull } from "drizzle-orm";
import { adminAccess } from "../src/services/auth/admin-access";
import { applications } from "@/database/schema/applications/application";
import { jobs } from "@/database/schema/offers/offer";
import {
  readApplicationCv,
  setApplicationReview,
} from "../src/services/applications/inspection";
import { getAdminJobDetails, getJob } from "../src/services/offers/queries";
import { configureTestAuth } from "./fixtures/auth";
import { prepareTestDatabase } from "./fixtures/database";

test("Las postulaciones comienzan como nuevas y sólo la revisión explícita fija la fecha", async () => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-revision-"));
  process.env.EMPLEO_DATA_DIR = dir;
  const auth = configureTestAuth("operadora", "clave-de-prueba-local");
  const database = prepareTestDatabase();
  try {
    database
      .insert(jobs)
      .values({
        id: "prueba-revision",
        title: "Oferta para revisar",
        description: "Detalle",
        location: "Caseros",
        source: "Portal",
        status: "open",
        fields: "[]",
      })
      .run();
    const insertApplication = (id: string) =>
      database
        .insert(applications)
        .values({
          id,
          job_id: "prueba-revision",
          job_key: "prueba-revision",
          job_title: "Oferta para revisar",
          name: "Postulante",
          email: id + "@example.test",
          phone: "",
          answers: "[]",
          cv: Uint8Array.of(0),
        })
        .run();
    const applicationId = "primera";
    insertApplication(applicationId);
    assert.equal(getAdminJobDetails("prueba-revision")?.publication, "published");
    assert.equal(getJob("prueba-revision")?.title, "Oferta para revisar");
    const pending = () =>
      database
        .select({ total: count() })
        .from(applications)
        .where(isNull(applications.reviewed_at))
        .get()?.total;
    const reviewedAt = () =>
      database
        .select({ date: applications.reviewed_at })
        .from(applications)
        .where(eq(applications.id, applicationId))
        .get()?.date;
    assert.equal(pending(), 1);
    assert.equal(reviewedAt(), null);
    const cookie = await auth.signIn();
    const access = await adminAccess(new Headers({ cookie, origin: auth.origin }));
    assert.equal(access.status, 200);
    assert.equal(setApplicationReview(applicationId, access.admin, true).status, 409);
    readApplicationCv(applicationId, access.admin);
    const marked = setApplicationReview(applicationId, access.admin, true);
    assert.equal(marked.status, 200);
    assert.equal(marked.changed, true);
    assert.ok(reviewedAt());
    assert.equal(pending(), 0);
    database
      .update(applications)
      .set({ reviewed_at: "2026-01-01 10:00:00" })
      .where(eq(applications.id, applicationId))
      .run();
    const repeated = setApplicationReview(applicationId, access.admin, true);
    assert.equal(repeated.status, 200);
    assert.equal(repeated.changed, false);
    assert.equal(reviewedAt(), "2026-01-01 10:00:00");
    assert.equal(setApplicationReview("desconocida", access.admin, true).status, 404);
    insertApplication("nueva");
    assert.equal(pending(), 1);
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
