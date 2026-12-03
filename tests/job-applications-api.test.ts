import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { NextRequest } from "next/server";
import { prepareTestDatabase } from "./fixtures/database";
import { listAdminJobs } from "../src/services/offers/queries";
import { getAuth } from "@/services/auth/config";
import { bootstrapAdmin } from "@/services/auth/bootstrap";
import {
  GET,
  POST,
} from "../src/app/api/admin/ofertas/[id]/postulaciones/route";

test("La lista privada conserva recuentos, encuentra la página correcta, valida pertenencia y descarta de forma reversible", async () => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-paginacion-"));
  process.env.EMPLEO_DATA_DIR = dir;
  process.env.ADMIN_USERNAME = "qa";
  process.env.ADMIN_PASSWORD = "local-credencial-de-prueba";
  process.env.BETTER_AUTH_SECRET = "local-secret-for-private-api-tests-only";
  process.env.APP_BASE_URL = "https://empleo.example.test";
  const database = prepareTestDatabase();
  try {
    const [one, two] = listAdminJobs();
    const insert = database.$client.prepare(
      "INSERT INTO applications(id,job_id,job_key,job_title,name,email,phone,answers,cv) VALUES(?,?,?,?,?,?,?,'[]',X'00')",
    );
    for (let i = 1; i <= 12; i++)
      insert.run(
        "app-" + i,
        one.id,
        one.id,
        one.title,
        "QA " + i,
        "persona" + i + "@example.test",
        "11 1234-5678",
      );
    insert.run(
      "other",
      two.id,
      two.id,
      two.title,
      "Otra",
      "otra@example.test",
      "11 1234-5678",
    );
    assert.equal(
      listAdminJobs().find((j) => j.id === one.id)?.applicationCount,
      12,
    );
    const ctx = { params: Promise.resolve({ id: one.id }) };
    const base = "https://empleo.example.test",
      uri = base + "/api/admin/ofertas/" + one.id + "/postulaciones";
    await bootstrapAdmin("qa");
    const response = await getAuth()!.api.signInUsername({
      body: { username: "qa", password: process.env.ADMIN_PASSWORD! },
      asResponse: true,
    });
    assert.equal(response.status, 200);
    const cookie = response.headers
      .getSetCookie()
      .map((item) => item.split(";")[0])
      .join("; ");
    assert.ok(cookie);
    const get = async (q: string) =>
      GET(new NextRequest(uri + q, { headers: { cookie } }), ctx);
    const post = (
      applicationId: string,
      dismissed: unknown,
      origin: string | null = base,
      authenticated = true,
    ) =>
      POST(
        new NextRequest(uri, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(origin ? { origin } : {}),
            ...(authenticated ? { cookie } : {}),
          },
          body: JSON.stringify({ applicationId, dismissed }),
        }),
        ctx,
      );
    assert.equal((await GET(new NextRequest(uri), ctx)).status, 401);
    const auth = getAuth()!;
    await auth.api.createUser({
      body: {
        email: "lectora@example.test",
        password: "contraseña-lectora-larga",
        name: "Lectora",
        role: "user",
        data: { username: "lectora" },
      },
    });
    const userSignIn = await auth.api.signInUsername({
      body: { username: "lectora", password: "contraseña-lectora-larga" },
      asResponse: true,
    });
    assert.equal(userSignIn.status, 200);
    const userCookie = userSignIn.headers
      .getSetCookie()
      .map((item) => item.split(";")[0])
      .join("; ");
    assert.equal(
      (
        await GET(
          new NextRequest(uri, { headers: { cookie: userCookie } }),
          ctx,
        )
      ).status,
      403,
    );
    assert.equal((await post("app-1", true, base, false)).status, 401);
    assert.equal(
      (await post("app-1", true, "https://other.example.test")).status,
      403,
    );
    assert.equal((await post("app-1", true, null)).status, 403);
    assert.equal((await post("app-1", "true")).status, 400);
    assert.equal((await post("other", true)).status, 404);
    assert.equal((await get("?app=other")).status, 404);
    const first = await get("?page=1");
    assert.match(first.headers.get("cache-control") || "", /no-store/);
    const data = await first.json();
    assert.equal(data.items.length, 10);
    assert.equal(data.total, 12);
    assert.equal(data.pages, 2);
    assert.deepEqual(
      Object.keys(data.items[0]).sort(),
      [
        "id",
        "name",
        "email",
        "phone",
        "createdAt",
        "reviewedAt",
        "dismissed",
      ].sort(),
    );
    const ordered = await (
      await get("?app=app-1&orden=postulante&dir=asc")
    ).json();
    assert.equal(ordered.page, 1);
    assert.equal(ordered.items[0].id, "app-1");
    const orderedTail = await (
      await get("?page=2&orden=postulante&dir=asc")
    ).json();
    assert.deepEqual(
      orderedTail.items.map((v: { id: string }) => v.id),
      ["app-8", "app-9"],
    );
    const target = await (await get("?page=1&app=app-1")).json();
    assert.equal(target.page, 2);
    assert.equal(target.items.at(-1).id, "app-1");
    assert.deepEqual(await (await post("app-1", true)).json(), {
      id: "app-1",
      dismissed: true,
      changed: true,
    });
    assert.equal(
      database.$client
        .prepare(
          "SELECT COUNT(*) n FROM applications WHERE reviewed_at IS NULL AND dismissed_at IS NULL AND job_id=?",
        )
        .get(one.id)?.n,
      11,
    );
    const stamps = () =>
      database.$client
        .prepare(
          "SELECT dismissed_at,reviewed_at FROM applications WHERE id='app-1'",
        )
        .get()!;
    assert.ok(stamps().dismissed_at);
    assert.equal(stamps().reviewed_at, null);
    database.$client.exec(
      "UPDATE applications SET dismissed_at='2026-01-01',reviewed_at='2025-12-30' WHERE id='app-1'",
    );
    await post("app-1", true);
    assert.equal(stamps().dismissed_at, "2026-01-01");
    assert.equal(
      (await (await get("?app=app-1")).json()).items.at(-1).dismissed,
      true,
    );
    await post("app-1", false);
    await post("app-1", false);
    assert.equal(stamps().reviewed_at, "2025-12-30");
    assert.equal(stamps().dismissed_at, null);
    assert.equal(
      listAdminJobs().find((j) => j.id === one.id)?.applicationCount,
      12,
    );
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
