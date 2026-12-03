import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db } from "@/services/database/connection";
import { prepareTestDatabase } from "./fixtures/database";
import { tokenLifetimeDays } from "@/constants/mcp";
import {
  authenticateMcpToken,
  issueMcpToken,
  listMcpTokens,
  revokeMcpToken,
} from "../src/services/mcp/credentials";

test("Las credenciales son personales, vencen, se revocan y el historial no guarda secretos", () => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-mcp-"));
  process.env.EMPLEO_DATA_DIR = dir;
  prepareTestDatabase();
  const owner = (process.env.ADMIN_USERNAME = "qa-personal");
  process.env.ADMIN_PASSWORD = "prueba-aislada-de-credenciales";
  try {
    const now = Date.now();
    assert.throws(() => issueMcpToken("otro", "prueba", now));
    const token = issueMcpToken(owner, "Asistente de QA", now);
    const [row] = listMcpTokens(owner);
    assert.equal(listMcpTokens("otro").length, 0);
    assert.equal(Object.getPrototypeOf(row), Object.prototype);
    assert.equal(row.last_used_at, null);
    assert.equal(authenticateMcpToken(token, now + 1)?.username, owner);
    assert.equal(listMcpTokens(owner)[0].last_used_at, now + 1);
    assert.equal(
      authenticateMcpToken(token, now + tokenLifetimeDays * 86400000),
      null,
    );
    assert.equal(revokeMcpToken("otro", row.id, now + 2), false);
    assert.equal(revokeMcpToken(owner, row.id, now + 3), true);
    assert.equal(authenticateMcpToken(token, now + 4), null);
    assert.equal(revokeMcpToken(owner, row.id, now + 5), false);
    const events = db()
      .$client.prepare("SELECT * FROM admin_changes ORDER BY id")
      .all();
    assert.deepEqual(
      events.map((event) => event.action),
      ["mcp.create", "mcp.revoke"],
    );
    assert.ok(!JSON.stringify(events).includes(token));
    assert.ok(
      !JSON.stringify(
        db().$client.prepare("SELECT * FROM mcp_tokens").all(),
      ).includes(token),
    );
  } finally {
    db().$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
