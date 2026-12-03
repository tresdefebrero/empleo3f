import assert from "node:assert/strict";
import test from "node:test";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrateDatabase } from "@/services/database/migrate";
import { historyDetail, historyList } from "../src/services/audit/audit-history";

test("El historial agrupa cambios y omite lecturas heredadas del listado, búsqueda, filtros y detalle", () => {
  const db = drizzle(":memory:");
  try {
    migrateDatabase(db);
    const insert = db.$client.prepare(
      "INSERT INTO admin_audit(group_id,actor,action,entity_type,entity_id,before_json,after_json) VALUES('group','prueba','batch.offers.publish','job',?,?,?)",
    );
    for (let id = 1; id <= 28; id++)
      insert.run(
        String(id),
        '{"publication":"draft"}',
        '{"publication":"published"}',
      );
    const access = db.$client.prepare(
      "INSERT INTO admin_audit(group_id,actor,action,entity_type,entity_id) VALUES(?, 'legado', 'navigation.open', 'section', ?)",
    );
    access.run("lectura-antigua", "resumen");
    access.run("group", "entidad-solo-lectura");
    const sort = { orden: "filas", dir: "desc" } as const;
    const all = historyList(db, "", "", 1, sort);
    assert.deepEqual(
      all.rows.map((row) => row.affected),
      [28],
    );
    assert.equal(
      historyList(db, "batch.offers.publish", "28", 1, sort).rows[0].affected,
      28,
    );
    assert.equal(historyList(db, "navigation.open", "28", 1, sort).total, 0);
    assert.equal(all.total, 1);
    assert.deepEqual(all.actions, ["batch.offers.publish"]);
    assert.equal(all.rows[0].action, "batch.offers.publish");
    assert.equal(historyList(db, "navigation.open", "", 1, sort).total, 0);
    assert.equal(historyList(db, "", "legado", 1, sort).total, 0);
    assert.equal(historyList(db, "", "entidad-solo-lectura", 1, sort).total, 0);
    assert.equal(historyDetail(db, "lectura-antigua", 1), null);
    const last = historyDetail(db, "group", 3)!;
    assert.equal(last.total, 28);
    assert.equal(last.page, 2);
    assert.equal(last.rows.length, 3);
    assert.deepEqual(last.rows[2].after, { publication: "published" });
    assert.equal(historyDetail(db, "absent", 1), null);
  } finally {
    db.$client.close();
  }
});
