import { login } from "../src/lib/auth/admin-auth";
import {
  readApplicationCv,
  setApplicationReview,
} from "../src/lib/applications/application-inspection";
import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db, getAdminJobDetails, getJob } from "../src/lib/data/db";

test("Las postulaciones existentes comienzan como nuevas y sólo la revisión explícita fija la fecha", () => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-revision-"));
  process.env.EMPLEO_DATA_DIR = dir;
  const legacy = new DatabaseSync(join(dir, "empleo.sqlite"));
  legacy.exec(`CREATE TABLE applications(
      id TEXT PRIMARY KEY,job_id TEXT,job_key TEXT NOT NULL,job_title TEXT NOT NULL,name TEXT NOT NULL,
      email TEXT NOT NULL,phone TEXT NOT NULL,answers TEXT NOT NULL,cv BLOB NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, UNIQUE(job_key,email)
    );
    INSERT INTO applications(id,job_key,job_title,name,email,phone,answers,cv) VALUES('legacy','1','Oferta','Postulante','historico@example.test','','[]',X'00');`);
  legacy.exec(`CREATE TABLE jobs (
    id TEXT PRIMARY KEY,title TEXT NOT NULL,description TEXT NOT NULL,location TEXT NOT NULL,
    source TEXT NOT NULL,status TEXT NOT NULL,fields TEXT NOT NULL,source_url TEXT,
    fields_complete INTEGER NOT NULL DEFAULT 1,revision INTEGER NOT NULL DEFAULT 1,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  INSERT INTO jobs(id,title,description,location,source,status,fields) VALUES('historica','Oferta histórica','Detalle','Caseros','Portal','open','[]');`);
  legacy.close();
  const database = db();
  try {
    assert.equal(getAdminJobDetails("historica")?.publication, "published");
    assert.equal(getJob("historica")?.title, "Oferta histórica");
    const pending = () =>
      database.$client
        .prepare(
          "SELECT COUNT(*) n FROM applications WHERE reviewed_at IS NULL",
        )
        .get()?.n;
    const row = () =>
      database.$client
        .prepare("SELECT reviewed_at FROM applications WHERE id='legacy'")
        .get();
    assert.equal(pending(), 1);
    assert.equal(row()?.reviewed_at, null);
    assert.equal(pending(), 1);
    process.env.ADMIN_USERNAME = "operadora";
    process.env.ADMIN_PASSWORD = "clave-de-prueba-local";
    const session = login("operadora", process.env.ADMIN_PASSWORD)!;
    assert.equal(setApplicationReview("legacy", session, true).status, 409);
    readApplicationCv("legacy", session);
    assert.equal(setApplicationReview("legacy", session, true).changed, true);
    assert.ok(row()?.reviewed_at);
    assert.equal(pending(), 0);
    database.$client
      .prepare(
        "UPDATE applications SET reviewed_at='2026-01-01 10:00:00' WHERE id='legacy'",
      )
      .run();
    assert.equal(setApplicationReview("legacy", session, true).changed, false);
    assert.equal(row()?.reviewed_at, "2026-01-01 10:00:00");
    assert.equal(
      setApplicationReview("desconocida", session, true).status,
      404,
    );
    database.$client
      .prepare(
        "INSERT INTO applications(id,job_key,job_title,name,email,phone,answers,cv) VALUES('new','2','Otra','Nueva','nueva@example.test','','[]',X'00')",
      )
      .run();
    assert.equal(pending(), 1);
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
