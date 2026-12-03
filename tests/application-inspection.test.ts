import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { db } from "../src/lib/data/db";
import { adminCookie } from "@/constants/admin/session";
import { login, revokeSession } from "../src/lib/auth/admin-auth";
import { GET, POST } from "../src/app/api/admin/postulaciones/[id]/route";
import { GET as cv } from "../src/app/api/admin/cv/[id]/route";

test("Sólo la sesión que recibió el CV puede marcar la ficha y se puede deshacer la revisión", async (t) => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-inspection-"));
  process.env.EMPLEO_DATA_DIR = dir;
  process.env.ADMIN_USERNAME = "operadora";
  process.env.ADMIN_PASSWORD = "credencial-aislada";
  const d = db();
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
    d.$client
      .prepare(
        "INSERT INTO applications(id,job_key,job_title,name,email,phone,answers,cv) VALUES(?,'oferta','Puesto','Nombre',?,'abc',?,?)",
      )
      .run(
        id,
        id + "@example.test",
        JSON.stringify(answers),
        Buffer.from(id === "sinCV" ? "" : "%PDF-archivo"),
      );
  const session = login("operadora", process.env.ADMIN_PASSWORD)!,
    other = login("operadora", process.env.ADMIN_PASSWORD)!;
  const origin = "https://empleo.example.test";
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
        Cookie: adminCookie + "=" + token,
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
  d.$client
    .prepare(
      "UPDATE applications SET dismissed_at=CURRENT_TIMESTAMP WHERE id='uno'",
    )
    .run();
  assert.equal((await set("uno", session, true)).status, 409);
  assert.deepEqual(
    d.$client
      .prepare(
        "SELECT action FROM admin_audit WHERE entity_id='uno' ORDER BY id",
      )
      .all()
      .map((r) => r.action),
    ["application.review", "application.unreview"],
  );
  revokeSession(session);
  assert.equal((await set("uno", session, false)).status, 401);
  assert.equal(
    d.$client.prepare("SELECT COUNT(*) n FROM application_cv_receipts").get()!
      .n,
    0,
  );
});
