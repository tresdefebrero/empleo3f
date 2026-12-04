import assert from "node:assert/strict";
import test from "node:test";
import { drizzle } from "drizzle-orm/node-sqlite";
import { PDFDocument } from "pdf-lib";
import { seedFixtures } from "../scripts/seed-fixtures";
import { migrateDatabase } from "@/database/migrate";
import { listAdminSubscribers } from "@/services/subscriptions/admin-subscribers";

test("La carga DEMO publica muestras identificables y conserva la base existente", async (t) => {
  const database = drizzle(":memory:");
  const client = database.$client;
  t.after(() => client.close());
  migrateDatabase(database);
  client.exec(`INSERT INTO jobs(id,title,description,location,source,status,fields)
    VALUES('real','Oferta existente','','Caseros','Oficina','open','[]');`);
  const now = Date.parse("2026-12-03T12:00:00Z");
  const counts = seedFixtures(database, "demo", now);
  assert.ok(Object.values(counts).every((count) => count > 1));
  assert.deepEqual(seedFixtures(database, "demo", now + 60_000), {
    ofertas: 0,
    postulaciones: 0,
    propuestas: 0,
    suscripciones: 0,
  });
  assert.equal(client.prepare("SELECT title FROM jobs WHERE id='real'").get()?.title, "Oferta existente");
  const offers = client.prepare("SELECT title,description,status,publication FROM jobs WHERE id != 'real'").all();
  assert.equal(offers.length, counts.ofertas);
  assert.ok(offers.every(({ title, description }) => String(title).includes("DEMO") && String(description).includes("DEMO")));
  assert.ok(offers.some(({ status, publication }) => status === "open" && publication === "published"));
  assert.ok(offers.some(({ publication }) => publication === "draft"));
  assert.ok(offers.some(({ publication }) => publication === "archived"));
  const applications = client.prepare("SELECT name,email,cv FROM applications").all();
  assert.equal(applications.length, counts.postulaciones);
  assert.ok(applications.every(({ name, email }) => String(name).includes("DEMO") && String(email).endsWith(".invalid")));
  assert.equal((await PDFDocument.load(applications[0].cv as Uint8Array)).getPageCount(), 1);
  const proposals = client.prepare("SELECT title,payload,status FROM proposals").all();
  assert.equal(proposals.length, counts.propuestas);
  assert.ok(proposals.every(({ title, payload }) => String(title).includes("DEMO") && JSON.parse(String(payload)).contactEmail.endsWith(".invalid")));
  assert.deepEqual(new Set(proposals.map(({ status }) => status)), new Set(["pending", "approved", "rejected"]));
  for (const filter of ["verificadas", "pendientes", "cambios"]) {
    const entries = listAdminSubscribers(database, "demo", filter, 1);
    assert.ok(entries.rows.length > 0, filter);
    assert.ok(entries.rows.every(({ email }) => email.endsWith(".invalid")));
    if (filter === "cambios") assert.ok(entries.rows.every(({ pending }) => pending?.length));
  }
  assert.ok(client.prepare("SELECT 1 FROM subscribers WHERE unsubscribe != ''").get() === undefined);
  const history = client.prepare("SELECT actor, action, entity_type FROM admin_changes").all();
  assert.equal(history.length, counts.ofertas + counts.postulaciones + counts.propuestas);
  assert.ok(history.every(({ actor, action }) => actor === "DEMO" && action === "demo.seed"));
  assert.deepEqual(new Set(history.map(({ entity_type }) => entity_type)), new Set(["job", "application", "proposal"]));
  for (const table of ["job_publications", "mail_outbox", "proposal_confirmation_mail", "application_email_queue", "auth_sessions", "mcp_tokens"]) {
    assert.equal(client.prepare(`SELECT count(*) AS total FROM ${table}`).get()?.total, 0, table);
  }
});
