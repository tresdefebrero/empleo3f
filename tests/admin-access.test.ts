import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { configureTestAuth } from "./fixtures/auth";
import { prepareTestDatabase } from "./fixtures/database";
import { eq } from "drizzle-orm";
import { authUsers } from "@/database/schema/auth/user";
import { portalAccess } from "@/services/auth/admin-access";
import { getAuth } from "@/services/auth/config";
import { signOutBrowser } from "@/services/auth/login";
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
    const missing = await cv(req(), ctx("ausente"));
    assert.equal(missing.status, 404);
    assert.equal(missing.headers.get("Cache-Control"), "private, no-store");
    assert.equal(missing.headers.get("X-Content-Type-Options"), "nosniff");
    assert.equal(
      (await cv(req({ "sec-fetch-site": "same-site" }), ctx("qa-id"))).status,
      403,
    );
    const download = await cv(
      req({ "sec-fetch-site": "same-origin" }),
      ctx("qa-id"),
    );
    assert.equal(download.status, 200);
    assert.equal(download.headers.get("Cache-Control"), "private, no-store");
    assert.equal(download.headers.get("Content-Security-Policy"), "sandbox");
    assert.match(
      download.headers.get("Content-Disposition") ?? "",
      /^attachment/,
    );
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
    // An external mailbox can read the public catalog. Its OTP session remains
    // read-only even if an administrator later promotes the underlying account.
    const email = "visitante@example.test";
    const api = getAuth()!.api;
    const otp = await api.createVerificationOTP({ body: { email, type: "sign-in" } });
    const signedIn = await api.signInEmailOTP({ body: { email, otp }, asResponse: true });
    assert.equal(signedIn.status, 200);
    const viewerCookie = signedIn.headers.getSetCookie().map(line => line.split(";")[0]).join("; ");
    const viewerRequest = req({ cookie: viewerCookie });
    assert.deepEqual(await portalAccess(viewerRequest.headers), { status: 200, mode: "viewer", email });
    database.update(authUsers).set({ role: "admin" }).where(eq(authUsers.email, email)).run();
    assert.equal((await cv(viewerRequest, ctx("qa-id"))).status, 403);
    assert.equal((await pdf(viewerRequest, ctx("qa-id"))).status, 403);
    assert.equal((await allPdf(viewerRequest, ctx(job.id))).status, 403);
    await signOutBrowser(viewerRequest.headers);
    assert.equal((await portalAccess(viewerRequest.headers)).status, 401);

    const headers = new Headers({ cookie, origin });
    await signOutBrowser(headers);
    await signOutBrowser(headers);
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
