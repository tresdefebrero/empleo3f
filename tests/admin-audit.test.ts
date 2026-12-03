import { adminAccess } from "../src/lib/auth/session";
import { configureTestAuth } from "./fixtures/auth";
import {
  readApplicationCv,
  setApplicationReview,
} from "../src/services/applications/inspection";
import assert from "node:assert/strict";
import test from "node:test";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { auditMutation } from "../src/services/audit/admin-audit";
import { prepareTestDatabase } from "./fixtures/database";
import { saveJob, deleteJob } from "../src/services/offers/writes";
import { setApplicationDismissed } from "../src/services/applications/writes";
import { applyAdminBatch } from "../src/lib/admin/admin-bulk";
import { queueApplicationEmail } from "../src/services/applications/application-email";
import { setNewsletterFrequency } from "../src/services/subscriptions/subscriptions";
import { reviewProposal } from "../src/services/proposals/proposals";

test("Las mutaciones administrativas y sus efectos se auditan atómicamente, sin duplicados ni datos de postulantes", async (t) => {
  const root = mkdtempSync(join(tmpdir(), "empleo-audit-"));
  process.env.EMPLEO_DATA_DIR = root;
  const d = prepareTestDatabase();
  t.after(() => {
    d.$client.close();
    rmSync(root, { recursive: true, force: true });
  });
  const audit = <T>(action: string, fn: () => T) =>
    auditMutation(d, "operadora", action, fn);
  const events = (action: string) =>
    d.$client
      .prepare("SELECT * FROM admin_audit WHERE action=? ORDER BY id")
      .all(action);
  const job = {
    title: "Puesto",
    description: "Descripción privada con persona@example.test",
    location: "Caseros",
    source: "Oficina",
    sourceUrl: "https://example.test/?token=privado",
    status: "open" as const,
    fields: [
      {
        type: "text" as const,
        label: "Correo para info@example.org",
        required: true,
      },
    ],
  };
  const id = audit("job.create", () => saveJob(undefined, job));
  const create = events("job.create");
  assert.equal(create.length, 2);
  assert.equal(create[0].group_id, create[1].group_id);
  assert.equal(create[0].before_json, null);
  assert.equal(JSON.parse(String(create[0].after_json)).title, "Puesto");
  const snapshot = JSON.parse(String(create[0].after_json));
  assert.equal(snapshot.description, "Descripción privada con [privado]");
  assert.deepEqual(JSON.parse(snapshot.fields), [
    { label: "Correo para [privado]", type: "text", required: true },
  ]);
  assert.equal(create[1].entity_type, "publication");
  assert.equal(create[0].entity_id, id);
  const archive = {
    kind: "offers",
    action: "archive",
    entries: [
      { id, revision: 1 },
      { id, revision: 1 },
      { id: "missing", revision: 1 },
    ],
  };
  assert.deepEqual(
    audit("batch.offers.archive", () => applyAdminBatch(d, archive)),
    { changed: 1, skipped: 2 },
  );
  audit("batch.offers.archive", () => applyAdminBatch(d, archive));
  const [archived] = events("batch.offers.archive");
  assert.equal(events("batch.offers.archive").length, 1);
  assert.equal(
    JSON.parse(String(archived.before_json)).publication,
    "published",
  );
  assert.equal(JSON.parse(String(archived.after_json)).publication, "archived");
  d.$client
    .prepare(
      "INSERT INTO applications(id,job_id,job_key,job_title,name,email,phone,answers,cv) VALUES('app',?,?,'Puesto','Nombre personal','persona@example.test','telefono privado','respuestas privadas',X'1234')",
    )
    .run(id, id);
  const auth = configureTestAuth("operadora", "clave-de-prueba-local");
  const cookie = await auth.signIn();
  const access = await adminAccess(
    new Headers({ cookie, origin: auth.origin }),
  );
  assert.equal(access.status, 200);
  readApplicationCv("app", access.admin);
  setApplicationReview("app", access.admin, true);
  setApplicationReview("app", access.admin, true);
  assert.equal(events("application.review").length, 1);
  audit("application.dismiss", () => setApplicationDismissed(id, "app", true));
  audit("application.dismiss", () => setApplicationDismissed(id, "app", true));
  assert.equal(events("application.dismiss").length, 1);
  const mail = {
    to: "destino@example.test",
    requestId: "17b79565-3ef6-47cd-82ea-685044512b62",
  };
  audit("application.email", () => queueApplicationEmail(d, "app", mail));
  audit("application.email", () => queueApplicationEmail(d, "app", mail));
  assert.equal(events("application.email").length, 1);
  d.$client
    .prepare(
      "INSERT INTO proposals(id,kind,title,payload) VALUES('p','empleo','Privada','payload privado')",
    )
    .run();
  audit("proposal.approve", () =>
    reviewProposal("p", "approved", "nota privada", d),
  );
  assert.equal(events("proposal.approve").length, 1);
  audit("newsletter.frequency", () => setNewsletterFrequency(d, "weekly"));
  audit("newsletter.frequency", () => setNewsletterFrequency(d, "weekly"));
  assert.equal(events("newsletter.frequency").length, 1);
  assert.throws(
    () =>
      audit("failed", () => {
        deleteJob(id, 2);
        throw Error("revertir");
      }),
    /revertir/,
  );
  assert(d.$client.prepare("SELECT id FROM jobs WHERE id=?").get(id));
  assert.equal(events("failed").length, 0);
  d.$client.exec(
    "CREATE TEMP TRIGGER block_history BEFORE INSERT ON admin_audit WHEN NEW.action='rejected' BEGIN SELECT RAISE(ABORT,'fail'); END;",
  );
  assert.throws(
    () => audit("rejected", () => deleteJob(id, 2)),
    (error: unknown) =>
      error instanceof Error &&
      error.cause instanceof Error &&
      error.cause.message.includes("fail"),
  );
  assert(d.$client.prepare("SELECT id FROM jobs WHERE id=?").get(id));
  audit("job.delete", () => deleteJob(id, 2));
  const deleted = events("job.delete");
  assert.equal(deleted.length, 2);
  assert.equal(deleted[0].group_id, deleted[1].group_id);
  assert.equal(deleted.find((r) => r.entity_type === "job")!.after_json, null);
  const unlinked = deleted.find((r) => r.entity_type === "application")!;
  assert.equal(JSON.parse(String(unlinked.before_json)).job_id, id);
  assert.equal(JSON.parse(String(unlinked.after_json)).job_id, null);
  const history = d.$client.prepare("SELECT * FROM admin_audit").all();
  assert.ok(
    history.every(
      (row) => row.actor === "operadora" && row.before_json !== row.after_json,
    ),
  );
  assert.doesNotMatch(
    JSON.stringify(history),
    /persona@example|destino@example|Nombre personal|telefono privado|respuestas privadas|nota privada|payload privado|token=privado/,
  );
});
