import assert from "node:assert/strict";
import test from "node:test";
import { DatabaseSync } from "node:sqlite";
import { setupAudit, recordAuditAccess } from "../src/lib/admin-audit";
import { historyDetail, historyList } from "../src/lib/audit-history";

test("history groups affected records and keeps accesses separate from mutations", () => {
  const db = new DatabaseSync(":memory:");
  try {
    setupAudit(db);
    const insert = db.prepare(
      "INSERT INTO admin_audit(group_id,actor,action,entity_type,entity_id,before_json,after_json) VALUES('group','prueba','batch.offers.publish','job',?,?,?)",
    );
    for (let id = 1; id <= 28; id++)
      insert.run(
        String(id),
        '{"publication":"draft"}',
        '{"publication":"published"}',
      );
    recordAuditAccess(db, {
      actor: "prueba",
      action: "navigation.open",
      entityType: "section",
      entityId: "ofertas",
    });
    const sort = { orden: "filas", dir: "desc" } as const;
    const all = historyList(db, "", "", 1, sort);
    assert.deepEqual(
      all.rows.map((row) => row.affected),
      [28, 0],
    );
    assert.equal(
      historyList(db, "batch.offers.publish", "28", 1, sort).rows[0].affected,
      28,
    );
    assert.equal(historyList(db, "navigation.open", "28", 1, sort).total, 0);
    const last = historyDetail(db, "group", 3)!;
    assert.equal(last.page, 2);
    assert.equal(last.rows.length, 3);
    assert.deepEqual(last.rows[2].after, { publication: "published" });
    assert.equal(historyDetail(db, "absent", 1), null);
  } finally {
    db.close();
  }
});
