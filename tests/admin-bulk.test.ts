import { test } from "node:test";
import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/node-sqlite";
import { applyAdminBatch } from "../src/lib/admin/admin-bulk";

function fixture() {
  const db = drizzle(":memory:");
  db.$client.exec(`
    CREATE TABLE jobs (id TEXT PRIMARY KEY, title TEXT, status TEXT, publication TEXT, revision INTEGER);
    CREATE TABLE job_publications (id INTEGER PRIMARY KEY, job_id TEXT, title TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP);
    CREATE TABLE proposals (id TEXT PRIMARY KEY, status TEXT, review_note TEXT, reviewed_at TEXT);
    INSERT INTO jobs VALUES
      ('visible','Publicado','open','published',2), ('work','Borrador','open','draft',1),
      ('closed','Cerrada','closed','published',5), ('arch','Archivada','closed','archived',4);
    INSERT INTO proposals VALUES ('pending','pending','',NULL),('done','rejected','Nota anterior','2025-10-01'),
      ('other','pending','',NULL);
  `);
  return db;
}

test("publica y reabre sólo revisiones actuales, sin duplicar notificaciones en reintentos", () => {
  const db = fixture();
  try {
    const entries = [
      { id: "work", revision: 1 },
      { id: "work", revision: 1 },
      { id: "visible", revision: 1 },
      { id: "arch", revision: 4 },
      { id: "missing", revision: 1 },
    ];
    const run = () =>
      applyAdminBatch(db, { kind: "offers", action: "publish", entries });
    assert.deepEqual(run(), { changed: 1, skipped: 4 });
    assert.deepEqual(run(), { changed: 0, skipped: 5 });
    const set = (id: string, revision: number, action: string) =>
      applyAdminBatch(db, {
        kind: "offers",
        action,
        entries: [{ id, revision }],
      }).changed;
    assert.equal(set("work", 1, "archive"), 0);
    assert.equal(set("work", 2, "open"), 0);
    assert.equal(set("arch", 4, "unpublish"), 0);
    assert.equal(set("arch", 4, "open"), 0);
    assert.equal(set("visible", 2, "restore"), 0);
    assert.equal(set("visible", 2, "unpublish"), 1);
    assert.equal(set("work", 2, "close"), 1);
    assert.equal(set("work", 3, "unverified"), 1);
    assert.equal(set("work", 4, "open"), 1);
    assert.equal(set("closed", 5, "archive"), 1);
    assert.equal(set("closed", 6, "restore"), 1);
    assert.equal(set("closed", 7, "open"), 1);
    assert.deepEqual(
      db.$client
        .prepare("SELECT job_id FROM job_publications ORDER BY id")
        .all()
        .map((row) => row.job_id),
      ["work", "work"],
    );
    assert.deepEqual(
      {
        ...db.$client
          .prepare(
            "SELECT revision,publication,status FROM jobs WHERE id='closed'",
          )
          .get(),
      },
      { revision: 8, publication: "draft", status: "open" },
    );
  } finally {
    db.$client.close();
  }
});

test("rechaza o aprueba sólo propuestas confirmadas y pendientes y conserva las decisiones previas", () => {
  const db = fixture();
  try {
    const entries = ["pending", "done", "unconfirmed"].map((id) => ({ id }));
    const run = (action: string) =>
      applyAdminBatch(db, { kind: "proposals", action, entries });
    assert.deepEqual(run("approve"), { changed: 1, skipped: 2 });
    assert.deepEqual(run("approve"), { changed: 0, skipped: 3 });
    assert.deepEqual(run("reject"), { changed: 0, skipped: 3 });
    assert.deepEqual(
      {
        ...db.$client.prepare("SELECT * FROM proposals WHERE id='done'").get(),
      },
      {
        id: "done",
        status: "rejected",
        review_note: "Nota anterior",
        reviewed_at: "2025-10-01",
      },
    );
    assert.ok(
      db.$client
        .prepare("SELECT reviewed_at FROM proposals WHERE id='pending'")
        .get()?.reviewed_at,
    );
    assert.equal(
      applyAdminBatch(db, {
        kind: "proposals",
        action: "reject",
        entries: [{ id: "other" }],
      }).changed,
      1,
    );
  } finally {
    db.$client.close();
  }
});

test("valida todo el lote y revierte una falla durante la publicación", () => {
  const db = fixture();
  try {
    for (const input of [
      {
        kind: "offers",
        action: "archive",
        entries: [{ id: "work", revision: 1 }, { id: "visible" }],
      },
      {
        kind: "offers",
        action: "reject",
        entries: [{ id: "work", revision: 1 }],
      },
      { kind: "proposals", action: "archive", entries: [{ id: "other" }] },
      { kind: "foo", action: "open", entries: [] },
    ])
      assert.ok(applyAdminBatch(db, input).error);
    db.$client.exec(`INSERT INTO jobs VALUES ('extra','Extra','open','draft',1);
      CREATE TRIGGER simulate_failure BEFORE INSERT ON job_publications WHEN NEW.job_id='extra'
      BEGIN SELECT RAISE(ABORT, 'error de prueba'); END`);
    assert.throws(
      () =>
        applyAdminBatch(db, {
          kind: "offers",
          action: "publish",
          entries: [
            { id: "work", revision: 1 },
            { id: "extra", revision: 1 },
          ],
        }),
      (error: unknown) => error instanceof Error && error.cause instanceof Error && error.cause.message.includes("error de prueba"),
    );
    assert.equal(
      db.$client.prepare("SELECT COUNT(*) n FROM job_publications").get()?.n,
      0,
    );
    assert.equal(
      db.$client.prepare("SELECT revision FROM jobs WHERE id='work'").get()
        ?.revision,
      1,
    );
  } finally {
    db.$client.close();
  }
});
