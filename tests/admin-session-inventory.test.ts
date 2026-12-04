import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { eq } from "drizzle-orm";
import { authSchema } from "@/services/auth/auth-tables";
import { getAuth } from "@/services/auth/config";
import { adminAccess } from "../src/services/auth/admin-access";
import { sessionContext } from "../src/services/auth/proxy-context";
import {
  browserSessions,
  recordBrowserSession,
} from "../src/services/auth/sessions";
import { configureTestAuth } from "./fixtures/auth";
import { prepareTestDatabase } from "./fixtures/database";

test("el perfil muestra las sesiones vigentes de Better Auth y sólo acepta el contexto de un proxy verificado", async () => {
  const dir = mkdtempSync(join(tmpdir(), "sesiones-3f-"));
  process.env.EMPLEO_DATA_DIR = dir;
  const auth = configureTestAuth(
    "operadora",
    "secret-for-session-inventory-tests",
  );
  const secret = (process.env.ADMIN_SESSION_PROXY_SECRET =
    "confidencial-para-el-proxy-de-prueba");
  const headers = new Headers({
    origin: auth.origin,
    "user-agent": "Mozilla/5.0 (iPhone) CriOS/123",
    "x-forwarded-for": "203.0.113.5",
    "x-empleo-client-ip": "192.0.2.6",
    "x-empleo-client-location": "Buenos Aires",
  });
  assert.deepEqual(sessionContext(headers), {
    agent: headers.get("user-agent"),
    ip: null,
    location: null,
  });
  headers.set("x-empleo-proxy-key", secret);
  assert.equal(sessionContext(headers).ip, "192.0.2.6");
  const malformed = new Headers(headers);
  malformed.set("x-empleo-client-ip", "192.0.2.2, 192.0.2.3");
  assert.equal(sessionContext(malformed).ip, null);

  const database = prepareTestDatabase();
  try {
    const firstCookie = await auth.signIn();
    headers.set("cookie", firstCookie);
    const first = await adminAccess(headers);
    assert.equal(first.status, 200);
    const current = await getAuth()!.api.getSession({ headers });
    assert.ok(current);
    recordBrowserSession(current.session.token, headers);

    const secondCookie = await auth.signIn();
    const second = await adminAccess(
      new Headers({ cookie: secondCookie, origin: auth.origin }),
    );
    assert.equal(second.status, 200);
    const inventory = browserSessions(first.admin);
    assert.equal(inventory.sessions.length, 2);
    assert.ok(inventory.lastLogin);
    assert.equal(inventory.sessions.filter((row) => row.current).length, 1);
    assert.equal(inventory.sessions[0].device, "Chrome · iOS");
    assert.equal(inventory.sessions[0].ip, "192.0.2.6");
    assert.equal(inventory.sessions[0].location, "Buenos Aires");

    await auth.signOut(secondCookie);
    assert.equal(browserSessions(first.admin).sessions.length, 1);
    database
      .update(authSchema.session)
      .set({ expiresAt: new Date(0) })
      .where(eq(authSchema.session.id, first.admin.sessionId))
      .run();
    assert.equal(browserSessions(first.admin).sessions.length, 0);
    assert.equal((await adminAccess(headers)).status, 401);
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
