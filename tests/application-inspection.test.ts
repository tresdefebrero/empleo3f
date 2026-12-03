import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { count, eq, sql } from "drizzle-orm";
import { authCvReceipts } from "@/services/applications/schema/auth-cv-receipt";
import { adminAudit } from "@/services/audit/schema/event";
import { applications } from "@/services/applications/schema/application";
import { configureTestAuth } from "./fixtures/auth";
import { prepareTestDatabase } from "./fixtures/database";
import { GET, POST } from "../src/app/api/admin/postulaciones/[id]/route";
import { GET as cv } from "../src/app/api/admin/cv/[id]/route";

test("Sólo la sesión que recibió el CV puede marcar la ficha y se puede deshacer la revisión", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-inspection-"));
  process.env.EMPLEO_DATA_DIR = dir;
  const auth = configureTestAuth("operadora", "credencial-aislada");
  const d = prepareTestDatabase();
  t.after(() => {
    d.$client.close();
    rmSync(dir, { recursive: true, force: true });
  });
  const answers = [
    { label: "DNI", answer: "privado" },
    { label: "Experiencia", answer: "tres años" },
    { label: "Disponibilidad", answer: ["mañana"] },
  ];
  for (const id of ["uno", "dos", "sinCV"])
    d.insert(applications)
      .values({
        id,
        job_key: "oferta",
        job_title: "Puesto",
        name: "Nombre",
        email: id + "@example.test",
        phone: "abc",
        answers: JSON.stringify(answers),
        cv: Buffer.from(id === "sinCV" ? "" : "%PDF-archivo"),
      })
      .run();
  const session = await auth.signIn();
  const other = await auth.signIn();
  const { origin } = auth;
  const context = (id: string) => ({ params: Promise.resolve({ id }) });
  function req(
    token: string,
    query = "",
    method = "GET",
    reviewed = true,
    extra: Record<string, string> = {},
  ) {
    return new NextRequest(origin + "/api/admin/postulaciones/uno" + query, {
      method,
      headers: {
        Cookie: token,
        Origin: origin,
        "Content-Type": "application/json",
        ...extra,
      },
      ...(method === "POST" ? { body: JSON.stringify({ reviewed }) } : {}),
    });
  }
  const set = (id: string, token: string, reviewed: boolean) =>
    POST(req(token, "", "POST", reviewed), context(id));
  assert.equal((await GET(req(""), context("uno"))).status, 401);
  const detail = await (await GET(req(session), context("uno"))).json();
  assert.equal(detail.canReview, false);
  assert.deepEqual(detail.answers, answers.slice(1));
  assert.deepEqual(
    (await (await GET(req(session, "?details=1"), context("uno"))).json())
      .answers,
    answers,
  );
  assert.equal(
    (await cv(req(session, "", "HEAD"), context("uno"))).status,
    204,
  );
  assert.equal(
    (
      await cv(
        req(session, "", "GET", true, { "Sec-Purpose": "prefetch" }),
        context("uno"),
      )
    ).status,
    204,
  );
  assert.equal((await set("uno", session, true)).status, 409);
  assert.equal((await cv(req(session), context("sinCV"))).status, 404);
  assert.equal((await set("sinCV", session, true)).status, 409);
  const delivered = await cv(req(session), context("uno"));
  assert.equal(delivered.status, 200);
  assert.equal(await delivered.text(), "%PDF-archivo");
  assert.equal(
    (await (await GET(req(session), context("uno"))).json()).canReview,
    true,
  );
  assert.equal((await set("dos", session, true)).status, 409);
  assert.equal((await set("uno", other, true)).status, 409);
  assert.equal(
    (
      await POST(
        req(session, "", "POST", true, { Origin: "https://foreign.example" }),
        context("uno"),
      )
    ).status,
    403,
  );
  assert.equal((await (await set("uno", session, true)).json()).changed, true);
  assert.equal((await (await set("uno", session, true)).json()).changed, false);
  assert.equal(
    (await (await set("uno", session, false)).json()).reviewedAt,
    null,
  );
  d.update(applications)
    .set({ dismissed_at: sql`CURRENT_TIMESTAMP` })
    .where(eq(applications.id, "uno"))
    .run();
  assert.equal((await set("uno", session, true)).status, 409);
  assert.deepEqual(
    d.select({ action: adminAudit.action })
      .from(adminAudit)
      .where(eq(adminAudit.entity_id, "uno"))
      .orderBy(adminAudit.id)
      .all()
      .map((row) => row.action),
    ["application.review", "application.unreview"],
  );
  await auth.signOut(session);
  assert.equal((await set("uno", session, false)).status, 401);
  assert.equal(
    d.select({ total: count() }).from(authCvReceipts).get()?.total,
    0,
  );
});
