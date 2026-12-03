import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db, listJobs } from "../src/lib/db";
import {
  getProposal,
  listProposals,
  reviewProposal,
} from "../src/lib/proposals";
import { POST } from "../src/app/api/propuestas/route";

const dir = mkdtempSync(join(tmpdir(), "empleo-propuestas-"));
process.env.EMPLEO_DATA_DIR = dir;
after(() => {
  db().close();
  rmSync(dir, { recursive: true, force: true });
});

const send = (data: unknown) =>
  POST(
    new Request("http://localhost/api/propuestas", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
    }),
  );
const contact = {
  contactName: "Persona de prueba",
  contactEmail: "persona@example.test",
};
test("Una propuesta por envío, privada durante y después de la revisión", async () => {
  const jobs = listJobs().length;
  const events = () =>
    db().prepare("SELECT COUNT(*) n FROM job_publications").get()!.n;
  const before = events();
  const job = {
    type: "empleo",
    requestId: randomUUID(),
    title: "Vacante de prueba",
    description: "Descripción ficticia",
    organization: "Taller",
    location: "Caseros",
    modality: "Presencial",
    ...contact,
  };
  const skill = {
    type: "habilidad",
    requestId: randomUUID(),
    title: "Taller",
    description: "Actividad ficticia",
    audience: "Personas adultas",
    availability: "Viernes",
    ...contact,
  };
  const results = await Promise.all([send(job), send(job), send(skill)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [200, 201, 201]);
  assert.equal((await results[0].json()).id, job.requestId);
  assert.equal(listProposals("pending", 1).total, 2);
  assert.equal((await send({ ...job, title: "Cambio" })).status, 409);
  assert.equal(
    reviewProposal(job.requestId, "approved", "Aprobación interna"),
    "updated",
  );
  assert.equal(
    reviewProposal(job.requestId, "rejected", "Cambio desactualizado"),
    "conflict",
  );
  assert.equal(
    reviewProposal(job.requestId, "approved", "Aprobación interna"),
    "unchanged",
  );
  assert.equal(
    reviewProposal(skill.requestId, "rejected", "Nota privada"),
    "updated",
  );
  assert.equal(getProposal(skill.requestId)?.note, "Nota privada");
  assert.equal((await send(skill)).status, 200);
  assert.equal(listProposals("pending", 1).total, 0);
  assert.equal(listProposals("approved", 1).rows[0].id, job.requestId);
  assert.equal(listProposals("rejected", 1).rows[0].id, skill.requestId);
  assert.equal(listJobs().length, jobs);
  assert.equal(events(), before);
});
test("La API pública valida formato, esquema y tamaño, e impide inyectar una decisión", async () => {
  const input = {
    type: "habilidad",
    requestId: randomUUID(),
    title: "Prueba",
    description: "Ejemplo",
    audience: "Equipo",
    availability: "Mañana",
    ...contact,
  };
  for (const change of [
    { status: "approved" },
    { audience: " " },
    { contactEmail: "inválido" },
    { requestId: "123" },
    { type: "empleo" },
    { description: "x".repeat(5001) },
  ])
    assert.equal((await send({ ...input, ...change })).status, 400);
  assert.equal(
    (await send({ ...input, description: "x".repeat(70000) })).status,
    413,
  );
  assert.equal(
    (
      await POST(
        new Request("http://localhost/api/propuestas", {
          method: "POST",
          body: "hello",
        }),
      )
    ).status,
    415,
  );
});
