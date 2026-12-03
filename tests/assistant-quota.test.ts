import assert from "node:assert/strict";
import { test } from "node:test";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrateDatabase } from "@/services/database/migrate";
import { visitor } from "../src/services/assistant/identity";
import {
  quotaStatus,
  reserveQuestion,
} from "../src/services/assistant/assistant-quota";

test("each free-form spot expires exactly sixty seconds after it was used", () => {
  const db = drizzle(":memory:");
  try {
    migrateDatabase(db);
    const start = 1_000_000;
    const a = visitor(db, undefined, start);
    // Old lifetime counters cannot establish usage in the new window.
    db.$client
      .prepare("UPDATE assistant_visitors SET used=3 WHERE token_hash=?")
      .run(a.id);
    for (const offset of [0, 10_000, 20_000])
      assert.ok(reserveQuestion(db, a.id, start + offset));
    assert.equal(reserveQuestion(db, a.id, start + 59_999), false);
    assert.deepEqual(quotaStatus(db, a.id, start + 59_999), {
      handoff: true,
      retryAfterMs: 1,
    });
    const restored = visitor(db, a.token, start + 60_000);
    assert.equal(restored.id, a.id);
    assert.equal(restored.handoff, false);
    assert.ok(reserveQuestion(db, a.id, start + 60_000));
    assert.equal(quotaStatus(db, a.id, start + 60_000).retryAfterMs, 10_000);
    assert.equal(reserveQuestion(db, a.id, start + 60_001), false);
    assert.ok(reserveQuestion(db, a.id, start + 70_000));
    assert.ok(reserveQuestion(db, a.id, start + 80_000));
    const b = visitor(db, undefined, start + 80_000);
    assert.equal(quotaStatus(db, b.id, start + 80_000).retryAfterMs, 0);
    const reset = visitor(db, a.token, start + 140_000);
    assert.equal(reset.retryAfterMs, 0);
    assert.equal(
      db.$client
        .prepare("SELECT count(*) AS n FROM assistant_query_times")
        .get()?.n,
      0,
    );
  } finally {
    db.$client.close();
  }
});
