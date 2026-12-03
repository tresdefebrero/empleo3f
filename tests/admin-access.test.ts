import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { configureTestAuth } from "./fixtures/auth";
import { prepareTestDatabase } from "./fixtures/database";
import { listAdminJobs } from "../src/services/offers/queries";
import { GET as cv } from "../src/app/api/admin/cv/[id]/route";
import { GET as pdf } from "../src/app/api/admin/postulaciones/[id]/pdf/route";
import { GET as allPdf } from "../src/app/api/admin/ofertas/[id]/pdf/route";

test("Los accesos y descargas conservan sus controles de sesión sin generar historial de cambios", async () => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-accesos-"));
  process.env.EMPLEO_DATA_DIR = dir;
  const actor = "equipo-qa";
  const password = "una-clave-de-prueba-larga";
  const auth = configureTestAuth(actor, password);
  const database = prepareTestDatabase();
  try {
    const { origin } = auth;
    const cookie = await auth.signIn();
    const job = listAdminJobs()[0];
    database.$client
      .prepare(
        "INSERT INTO applications(id,job_id,job_key,job_title,name,email,phone,answers,cv) VALUES('qa-id',?,?,?,'Persona QA','privado@example.test','123','[]',X'00')",
      )
      .run(job.id, job.id, job.title);
    const req = (extra = {}, method = "GET") =>
      new NextRequest(origin + "/api/admin/documento", {
        method,
        headers: { cookie, ...extra },
      });
    const ctx = (id: string) => ({ params: Promise.resolve({ id }) });
    assert.equal((await cv(req({ cookie: "" }), ctx("qa-id"))).status, 401);
    assert.equal(
      (await pdf(req({ purpose: "prefetch" }), ctx("qa-id"))).status,
      204,
    );
    assert.equal((await allPdf(req({}, "HEAD"), ctx(job.id))).status, 204);
    assert.equal((await cv(req(), ctx("ausente"))).status, 404);
    assert.equal((await cv(req(), ctx("qa-id"))).status, 200);
    assert.equal((await pdf(req(), ctx("qa-id"))).status, 200);
    assert.equal((await allPdf(req(), ctx(job.id))).status, 200);
    assert.equal(
      (
        await cv(
          req({ cookie: "empleo_admin_session=" + "a".repeat(64) }),
          ctx("qa-id"),
        )
      ).status,
      401,
    );
    await auth.signOut(cookie);
    await auth.signOut(cookie);
    assert.equal((await cv(req(), ctx("qa-id"))).status, 401);
    assert.equal(
      database.$client.prepare("SELECT COUNT(*) AS n FROM admin_audit").get()
        ?.n,
      0,
    );
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
