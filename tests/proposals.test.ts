import { after, test } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { db } from "@/database/connection";
import { prepareTestDatabase } from "./fixtures/database";
import { listJobs } from "../src/services/offers/queries";
import { getProposal, listProposals, reviewProposal } from "@/services/proposals/review";
import { confirmProposal, inspectProposal, saveProposal } from "@/services/proposals/submission";
import { drainProposalMail } from "@/services/proposals/confirmation-outbox";
import { firstJobIndustries, firstJobLocalities, firstJobProfiles } from "@/constants/employers/first-job";
import { proposalSchema } from "../src/schemas/proposals/submission";
import { POST } from "../src/app/api/propuestas/route";

const dir = mkdtempSync(join(tmpdir(), "empleo-propuestas-"));
process.env.EMPLEO_DATA_DIR = dir;
prepareTestDatabase();
after(() => {
  db().$client.close();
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
  contactPhone: "11 2345-6789",
  contactEmail: "persona@example.test",
};
async function delivered(now = Date.now()) {
  const messages = new Map<string, string>();
  await drainProposalMail(
    db(),
    async (m) => {
      const reference = m.text.match(/Referencia: ([0-9a-f-]{36})/)?.[1];
      assert.ok(reference);
      const token = m.text.match(/token=([a-f0-9]{64})/)?.[1];
      assert.ok(token);
      messages.set(reference, token);
    },
    "http://localhost",
    now,
    100,
  );
  return messages;
}
test("Una propuesta por envío, privada durante y después de la revisión", async () => {
  const jobs = listJobs().length;
  const events = () =>
    db().$client.prepare("SELECT COUNT(*) n FROM job_publications").get()!.n;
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
  assert.equal(listProposals("pending", 1).total, 0);
  assert.equal(getProposal(job.requestId), undefined);
  assert.equal(
    reviewProposal(job.requestId, "approved", "Prematura"),
    "conflict",
  );
  const messages = await delivered();
  assert.equal(messages.size, 2);
  for (const raw of messages.values()) {
    assert.equal(inspectProposal(raw), "valid");
    assert.equal(inspectProposal(raw), "valid");
  }
  assert.equal(listProposals("pending", 1).total, 0);
  for (const raw of messages.values()) {
    assert.equal(confirmProposal(raw), "confirmed");
    assert.equal(confirmProposal(raw), "already_confirmed");
    assert.equal(inspectProposal(raw), "already_confirmed");
    assert.equal(
      db()
        .$client.prepare(
          "SELECT 1 FROM proposal_confirmation_mail WHERE digest=? OR secret=?",
        )
        .get(raw, raw),
      undefined,
    );
  }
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
    { contactPhone: "" },
    { contactPhone: undefined },
    { contactPhone: "fuera de rango" },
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

test("Las ofertas conservan las preguntas libres, anteriores y omitidas", async () => {
  const job = {
    type: "empleo",
    requestId: randomUUID(),
    title: "Técnico",
    description: "Descripción",
    organization: "Organización",
    location: "Caseros",
    modality: "Presencial",
    ...contact,
  };
  const questions = [
    "¿Cuál es el nivel educativo más alto que alcanzaste?",
    "¿Cómo documentás un cambio de turno?",
  ];
  job.contactEmail = "custom@example.test";
  const custom = { ...job, screeningQuestions: questions };
  assert.equal((await send(custom)).status, 201);
  assert.equal(
    confirmProposal((await delivered()).get(job.requestId)!),
    "confirmed",
  );
  const stored = getProposal(job.requestId)?.proposal;
  assert.ok(stored?.type === "empleo");
  assert.deepEqual(stored.screeningQuestions, questions);
  assert.equal((await send(custom)).status, 200);
  assert.equal(
    (await send({ ...custom, screeningQuestions: questions.toReversed() }))
      .status,
    409,
  );
  const old = {
    ...job,
    requestId: randomUUID(),
    quickRequirements: ["Experiencia en manejo de autoelevador (clark)"],
    screeningQuestions: [
      "¿Tenés experiencia en manejo de autoelevador (clark)?",
    ],
  };
  assert.equal((await send(old)).status, 201);
  assert.equal((await send(old)).status, 200);
  assert.equal((await send({ ...job, requestId: randomUUID() })).status, 201);
  assert.equal(
    (await send({ ...job, requestId: randomUUID(), screeningQuestions: [] }))
      .status,
    201,
  );
  const max = Array.from({ length: 10 }, (_, i) => String(i).padEnd(200, "a"));
  assert.equal(
    (await send({ ...job, requestId: randomUUID(), screeningQuestions: max }))
      .status,
    201,
  );
  for (const invalid of [
    [...max, "Otra"],
    ["x".repeat(201)],
    ["  "],
    [{ label: "Pregunta" }],
    "Pregunta",
  ])
    assert.equal(
      (
        await send({
          ...job,
          requestId: randomUUID(),
          screeningQuestions: invalid,
        })
      ).status,
      400,
    );
});

test("Al vencer se puede pedir otro enlace con los mismos datos; los reintentos preservan el identificador de entrega", async () => {
  const now = Date.now(),
    day = 86400000;
  const p = proposalSchema.parse({
    ...contact,
    contactEmail: "reintentos@example.test",
    type: "habilidad",
    title: "Reintentos",
    description: "Descripción",
    audience: "Vecinos",
    availability: "Tardes",
    requestId: randomUUID(),
  });
  assert.equal(saveProposal(p, now), "created");
  const keys: string[] = [];
  const first = await drainProposalMail(
    db(),
    async (_m, k) => {
      keys.push(k);
      throw Error("sin red");
    },
    "http://localhost",
    now,
  );
  assert.ok(first.failed >= 1);
  let raw = "";
  await drainProposalMail(
    db(),
    async (m, k) => {
      if (m.to === p.contactEmail) {
        raw = m.text.match(/token=([a-f0-9]{64})/)![1];
        assert.ok(keys.includes(k));
      }
    },
    "http://localhost",
    now + 31000,
  );
  assert.ok(raw);
  assert.equal(inspectProposal(raw, now + day), "expired");
  assert.equal(confirmProposal(raw, now + day), "expired");
  assert.equal(saveProposal(p, now + day), "renewed");
  const next = (await delivered(now + day + 1)).get(p.requestId)!;
  assert.notEqual(next, raw);
  assert.equal(confirmProposal(next, now + day + 2), "confirmed");
  assert.equal(inspectProposal(raw, now + day + 3), "expired");
  assert.equal(inspectProposal("incorrecto"), "invalid");
});
test("Mantiene las filas históricas y limita nuevas solicitudes al mismo destinatario", async () => {
  const id = randomUUID();
  const historical = {
    ...contact,
    type: "empleo",
    title: "Histórica",
    requestId: id,
  };
  db()
    .$client.prepare(
      "INSERT INTO proposals(id,kind,title,payload) VALUES(?,?,?,?)",
    )
    .run(id, "empleo", historical.title, JSON.stringify(historical));
  assert.ok(getProposal(id));
  assert.equal(reviewProposal(id, "approved", "histórica"), "updated");
  const payload = {
    ...contact,
    contactEmail: "limit@example.test",
    type: "habilidad",
    title: "Taller",
    description: "Detalles",
    audience: "Vecinos",
    availability: "Mañana",
  };
  for (let i = 0; i < 5; i++)
    assert.equal(
      (await send({ ...payload, requestId: randomUUID() })).status,
      201,
    );
  assert.equal(
    (await send({ ...payload, requestId: randomUUID() })).status,
    429,
  );
});

test("Sólo las ofertas nuevas requieren localidad del catálogo y conservan dirección cuando corresponde", async () => {
  const base = {
    ...contact,
    contactEmail: "localidad@example.test",
    type: "empleo",
    requestId: randomUUID(),
    title: "Oferta",
    description: "Detalles",
    organization: "Comercio",
    location: "Caseros",
    modality: "Presencial",
  };
  const withAddress = proposalSchema.parse({
    ...base,
    address: "  Calle 123  ",
  });
  assert.equal(
    withAddress.type === "empleo" && withAddress.address,
    "Calle 123",
  );
  assert.equal(
    proposalSchema.safeParse({ ...base, location: "Texto libre" }).success,
    false,
  );
  assert.equal(
    proposalSchema.safeParse({ ...base, address: "x".repeat(251) }).success,
    false,
  );
  assert.equal(
    proposalSchema.safeParse({
      ...base,
      location: "Villa Raffo",
      address: "x".repeat(250),
    }).success,
    true,
  );
  const remote = {
    ...base,
    location: "No aplica",
    address: "Dirección residual",
  };
  assert.equal((await send(remote)).status, 201);
  assert.equal(
    confirmProposal((await delivered()).get(base.requestId)!),
    "confirmed",
  );
  const record = getProposal(base.requestId)?.proposal;
  assert.ok(record?.type === "empleo");
  assert.equal(record.location, "No aplica");
  assert.equal(record.address, undefined);
  assert.equal((await send({ ...remote, address: undefined })).status, 200);
  const historicalId = randomUUID();
  db()
    .$client.prepare(
      "INSERT INTO proposals(id,kind,title,payload) VALUES(?,?,?,?)",
    )
    .run(
      historicalId,
      "empleo",
      "Histórica",
      JSON.stringify({
        ...base,
        requestId: historicalId,
        location: "Ubicación histórica fuera del catálogo",
      }),
    );
  assert.equal(
    getProposal(historicalId)?.proposal.location,
    "Ubicación histórica fuera del catálogo",
  );
  assert.equal(
    proposalSchema.safeParse({
      ...contact,
      type: "habilidad",
      title: "Taller",
      description: "Texto",
      requestId: randomUUID(),
      availability: "Tarde",
      audience: "Vecinos",
      location: "Otro lugar",
    }).success,
    true,
  );
});

test("habilidades admiten jornada, varias franjas o disponibilidad escrita", () => {
  const skill = {
    type: "habilidad",
    requestId: randomUUID(),
    title: "Taller",
    description: "Carpintería",
    contactName: "Contacto",
    contactEmail: "taller@example.org",
    contactPhone: "11 5555 1234",
    audience: "Vecinos",
  };
  assert.equal(proposalSchema.safeParse(skill).success, false);
  for (const schedule of [
    { availability: "Sábados alternos" },
    { workSchedule: "Jornada completa" },
    { timeSlots: ["Mañana", "Noche"] },
    {
      workSchedule: "Jornada parcial",
      timeSlots: ["Tarde"],
      availability: "Los jueves",
    },
  ])
    assert.ok(proposalSchema.safeParse({ ...skill, ...schedule }).success);
  assert.equal(
    proposalSchema.safeParse({ ...skill, timeSlots: ["Otro"] }).success,
    false,
  );
});

test("La inscripción en Mi Primer Empleo valida las opciones y llega a revisión al confirmar el correo", async () => {
  const registration = {
    type: "primer-empleo",
    requestId: randomUUID(),
    ...contact,
    contactEmail: "practicas@example.test",
    organization: "Empresa de prueba",
    location: firstJobLocalities[0],
    industry: firstJobIndustries[0],
    technicalProfile: firstJobProfiles[0],
  };
  for (const change of [
    { industry: "other" }, { technicalProfile: "other" },
    { location: "barrio inventado" }, { industry: "sector inventado" },
    { technicalProfile: "perfil inventado" }, { contactPhone: "" },
    { contactEmail: "sin-correo" }, { status: "approved" },
  ]) {
    assert.equal((await send({ ...registration, ...change })).status, 400);
  }
  const data = {
    ...registration,
    industry: "other",
    otherIndustry: "Biotecnología",
    technicalProfile: "other",
    otherTechnicalProfile: "Técnico en alimentos",
  };
  const receipt = await send(data);
  assert.equal(receipt.status, 201);
  assert.equal((await receipt.json()).id, data.requestId);
  assert.equal((await send(data)).status, 200);
  assert.equal(getProposal(data.requestId), undefined);
  const token = (await delivered()).get(data.requestId);
  assert.ok(token);
  assert.equal(confirmProposal(token), "confirmed");
  const row = listProposals("pending", 1).rows.find(({ id }) => id === data.requestId);
  assert.equal(row?.kind, data.type);
  assert.equal(row?.title, data.organization);
  const confirmed = getProposal(data.requestId);
  assert.equal(confirmed?.proposal.contactEmail, data.contactEmail);
  assert.equal(reviewProposal(data.requestId, "approved", "Práctica revisada"), "updated");
  assert.equal(getProposal(data.requestId)?.offerId, null);
});
