import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { adminCookie } from "@/constants/admin/session";
import {
  authenticatedAdmin,
  login,
  revokeSession,
} from "../src/lib/auth/admin-auth";
import { db, listAdminJobs } from "../src/lib/data/db";
import { GET as cv } from "../src/app/api/admin/cv/[id]/route";
import { GET as pdf } from "../src/app/api/admin/postulaciones/[id]/pdf/route";
import { GET as allPdf } from "../src/app/api/admin/ofertas/[id]/pdf/route";

test("Los accesos y descargas conservan sus controles de sesión sin generar historial de cambios", async () => {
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
    revokeSession(token);
    revokeSession(token);
    assert.equal(authenticatedAdmin(token), null);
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
