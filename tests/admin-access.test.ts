import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import {
  authenticatedAdmin,
  adminCookie,
  login,
  revokeSession,
} from "../src/lib/admin-auth";
import { adminSection } from "../src/lib/admin-access-events";
import { db, listAdminJobs } from "../src/lib/db";
import { POST } from "../src/app/api/admin/accesos/route";
import { GET as cv } from "../src/app/api/admin/cv/[id]/route";
import { GET as pdf } from "../src/app/api/admin/postulaciones/[id]/pdf/route";
import { GET as allPdf } from "../src/app/api/admin/ofertas/[id]/pdf/route";

test("Audita sesiones, navegación intencional y descargas sin consultas, credenciales ni CV", async () => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-accesos-"));
  process.env.EMPLEO_DATA_DIR = dir;
  const actor = (process.env.ADMIN_USERNAME = "equipo-qa");
  const password = (process.env.ADMIN_PASSWORD = "una-clave-de-prueba-larga");
  const database = db();
  try {
    assert.equal(login("privado@example.test", password), null);
    const token = login(actor, password)!;
    assert.equal(authenticatedAdmin(token), actor);
    const origin = "https://empleo.example.test";
    const cookie = adminCookie + "=" + token;
    const record = (
      action: string,
      id: string,
      site = origin,
      session = cookie,
    ) =>
      POST(
        new NextRequest(origin + "/api/admin/accesos", {
          method: "POST",
          headers: {
            origin: site,
            cookie: session,
            "content-type": "application/json",
          },
          body: JSON.stringify({ action, id, q: "privado@example.test" }),
        }),
      );
    assert.equal(
      (await record("search.run", "privado@example.test")).status,
      400,
    );
    assert.equal((await record("session.login", "ofertas")).status, 400);
    assert.equal(
      (await record("search.run", "ofertas", "https://otro.example.test"))
        .status,
      403,
    );
    assert.equal(
      (await record("search.run", "ofertas", origin, "")).status,
      401,
    );
    assert.equal((await record("search.run", "ofertas")).status, 204);
    const job = listAdminJobs()[0];
    database
      .prepare(
        "INSERT INTO applications(id,job_id,job_key,job_title,name,email,phone,answers,cv) VALUES('qa-id',?,?,?,'Persona QA','privado@example.test','123','[]',X'00')",
      )
      .run(job.id, job.id, job.title);
    assert.equal((await record("applications.open", "ausente")).status, 404);
    assert.equal((await record("applications.open", job.id)).status, 204);
    assert.equal((await record("application.link_copy", "qa-id")).status, 204);
    assert.equal((await record("navigation.open", "historial")).status, 204);
    assert.equal(adminSection("/admin/propuestas/qa-id"), "propuestas");
    assert.equal(adminSection("/admin/login"), undefined);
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
    revokeSession(token);
    revokeSession(token);
    assert.equal(authenticatedAdmin(token), null);
    const rows = database
      .prepare(
        "SELECT actor,action,entity_type,entity_id,before_json,after_json FROM admin_audit ORDER BY id",
      )
      .all();
    assert.deepEqual(
      rows.map((row) => row.action),
      [
        "session.login_failed",
        "session.login",
        "search.run",
        "applications.open",
        "application.link_copy",
        "navigation.open",
        "application.cv_download",
        "application.pdf_download",
        "offer.pdf_download",
        "session.logout",
      ],
    );
    assert.equal(rows[0].actor, "no autenticado");
    assert.ok(
      rows
        .slice(1)
        .every(
          (row) =>
            row.actor === actor &&
            row.before_json === null &&
            row.after_json === null,
        ),
    );
    for (const secret of [password, token, "privado@example.test"])
      assert.ok(!JSON.stringify(rows).includes(secret));
  } finally {
    database.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
