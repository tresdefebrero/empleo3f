import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { sessionSeconds } from "@/constants/admin/session";
import {
  adminSessionKey,
  browserSessionInventory,
  isSessionValid,
  login,
  revokeSession,
} from "../src/lib/auth/admin-auth";
import {
  sessionContext,
  deviceLabel,
} from "../src/lib/auth/admin-session-inventory";
import { db } from "../src/lib/data/db";

test("el perfil aísla cuentas y credenciales, adopta sesiones verificadas y conserva el último ingreso", () => {
  const dir = mkdtempSync(join(tmpdir(), "sesiones-3f-"));
  process.env.EMPLEO_DATA_DIR = dir;
  const password = (process.env.ADMIN_PASSWORD =
    "secret-for-session-inventory-tests");
  process.env.ADMIN_USERNAME = "operadora";
  const secret = (process.env.ADMIN_SESSION_PROXY_SECRET =
    "confidencial-para-el-proxy-de-prueba");
  const headers = new Headers({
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
  const context = sessionContext(headers);
  assert.equal(context.ip, "192.0.2.6");
  headers.set("x-empleo-client-ip", "192.0.2.2, 192.0.2.3");
  assert.equal(sessionContext(headers).ip, null);
  assert.equal(deviceLabel(context.agent), "Chrome · iOS");
  const now = Date.now();
  const database = db();
  try {
    const first = login("operadora", password, now, context)!;
    const legacy = "a".repeat(64);
    database.$client
      .prepare("INSERT INTO admin_sessions(token_hash,expires) VALUES(?,?)")
      .run(adminSessionKey(legacy)!, now - 1000 + sessionSeconds * 1000);
    assert.equal(browserSessionInventory(first, now)!.sessions.length, 1);
    assert.ok(isSessionValid(legacy, now));
    const second = login("operadora", password, now + 1)!;
    const inventory = browserSessionInventory(first, now + 60001)!;
    assert.equal(inventory.sessions.length, 3);
    assert.equal(inventory.sessions[0].location, "Buenos Aires");
    assert.equal(inventory.sessions[0].lastSeen, now + 60001);
    assert.equal(inventory.sessions.filter((row) => row.current).length, 1);
    assert.equal(
      inventory.sessions.find((row) => row.loginAt === now - 1000)?.ip,
      null,
    );
    revokeSession(second);
    assert.equal(browserSessionInventory(second, now + 60002), null);
    assert.equal(
      browserSessionInventory(first, now + 60002)?.lastLogin,
      now + 1,
    );
    assert.equal(
      browserSessionInventory(first, now + 60002)?.sessions.length,
      2,
    );
    assert.equal(
      browserSessionInventory(first, now + sessionSeconds * 1000),
      null,
    );
    process.env.ADMIN_USERNAME = "otra";
    const other = login("otra", password, now + 60002)!;
    assert.equal(
      browserSessionInventory(other, now + 60002)?.sessions.length,
      1,
    );
    process.env.ADMIN_USERNAME = "operadora";
    process.env.ADMIN_PASSWORD = password + "-rotada";
    const rotated = login(
      "operadora",
      process.env.ADMIN_PASSWORD,
      now + 60003,
    )!;
    assert.equal(browserSessionInventory(first, now + 60003), null);
    assert.equal(
      browserSessionInventory(rotated, now + 60003)?.sessions.length,
      1,
    );
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
