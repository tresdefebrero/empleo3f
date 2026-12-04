import { test } from "node:test";
import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/node-sqlite";
import { adminDashboard } from "../src/services/admin/dashboard";

test("El tablero respeta los días de Argentina, muestra días vacíos y separa el período de las colas actuales", () => {
  const db = drizzle(":memory:");
  try {
    db.$client.exec(`
      CREATE TABLE jobs(id TEXT, title TEXT, status TEXT, created_at TEXT, publication TEXT);
      CREATE TABLE proposals(status TEXT,created_at TEXT);
      CREATE TABLE applications(job_key TEXT,job_title TEXT,reviewed_at TEXT,dismissed_at TEXT,created_at TEXT);
      INSERT INTO jobs VALUES('uno','Depósito','open','2026-11-15 03:00:00','published'),('dos','Borrador','open','2026-11-15 03:00:00','draft');
      INSERT INTO applications VALUES('uno','Depósito',NULL,NULL,'2026-11-27 02:59:59'),('uno','Depósito','2026-12-01',NULL,'2026-11-27 03:00:00'),('eliminada','Ventas',NULL,NULL,'2026-12-04 02:30:00');
      INSERT INTO proposals VALUES('pending','2026-11-12'),('approved','2026-12-02');
    `);
    const stats = adminDashboard(db, 7, Date.parse("2026-12-04T02:45:00Z"));
    assert.deepEqual(stats.applications, { current: 2, previous: 1 });
    assert.deepEqual(
      stats.daily.map((point) => point.count),
      [1, 0, 0, 0, 0, 0, 1],
    );
    assert.equal(stats.top.length, 2);
    assert.equal(stats.pending, 1);
    assert.equal(stats.newApplications, 2);
    assert.equal(stats.jobs.current, 0);
    assert.equal(stats.open, 1);
    const viewer = adminDashboard(db, 7, Date.parse("2026-12-04T02:45:00Z"), true);
    assert.deepEqual(viewer.top.map(({ id }) => id), ["uno"]);
    assert.equal(viewer.applications.current, stats.applications.current);
  } finally {
    db.$client.close();
  }
});
