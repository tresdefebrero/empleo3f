import type { JobInput } from "@/types/offers/contracts";
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { MAX_MULTIPART } from "@/constants/application";
import { db } from "@/database/connection";
import { getAuth } from "@/services/auth/config";
import { signInWithPassword } from "@/services/auth/login";
import { loginFailures } from "@/database/schema/auth/login-failure";
import { authSessions } from "@/database/schema/auth/session";
import { configureTestAuth } from "./fixtures/auth";
import { prepareTestDatabase } from "./fixtures/database";
import {
  listJobs,
  listAdminJobs,
  getAdminJobDetails,
  getJob,
  getSourceUrl,
  jobDetails,
} from "../src/services/offers/queries";
import {
  setJobPublication,
  saveJob,
  saveJobWithResult,
  deleteJob,
} from "../src/services/offers/writes";
import { saveApplication } from "../src/services/applications/writes";
import { listAdminApplications } from "@/services/applications/queries";
import { readApplicantForm } from "../src/app/api/ofertas/[id]/postular/applicant-form";
import { parseApplicant } from "../src/services/applications/applicant";

const temp = mkdtempSync(join(tmpdir(), "empleo-app-test-"));
const sample: JobInput = {
  title: "Mecánica",
  description: "Trabajo de prueba",
  location: "Caseros",
  source: "Portal de prueba",
  status: "open",
  fields: [
    {
      label: "Turnos",
      type: "multiselect",
      required: true,
      options: ["Día", "Noche"],
    },
  ],
};
before(() => {
  process.env.EMPLEO_DATA_DIR = join(temp, "private");
  prepareTestDatabase([{ ...sample, status: "unverified", id: "seed" }]);
});
after(() => {
  db().$client.close();
  rmSync(temp, { recursive: true, force: true });
});

test("una semilla se conserva y las transiciones a abierta generan exactamente un evento", () => {
  assert.equal(listJobs()[0].id, "seed");
  const key = saveJob(undefined, { ...sample, status: "unverified" });
  assert.equal(
    db().$client.prepare("SELECT COUNT(*) AS n FROM job_publications").get()?.n,
    0,
  );
  saveJob(key, sample, 1);
  saveJob(key, { ...sample, title: "Mecánica de taller" }, 2);
  assert.throws(() => saveJob(key, sample, 1), /cambió/);
  assert.equal(
    db()
      .$client.prepare(
        "SELECT COUNT(*) AS n FROM job_publications WHERE job_id=?",
      )
      .get(key)?.n,
    1,
  );
  saveJob(key, { ...sample, status: "closed" }, 3);
  saveJob(key, sample, 4);
  assert.equal(
    db()
      .$client.prepare(
        "SELECT COUNT(*) AS n FROM job_publications WHERE job_id=?",
      )
      .get(key)?.n,
    2,
  );
  assert.throws(() => deleteJob(key, 4), /cambió/);
  deleteJob(key, 5);
  assert.equal(jobDetails(key), undefined);
});

test("guardar una oferta idéntica conserva la revisión y no duplica publicaciones", () => {
  const first = saveJobWithResult(undefined, sample);
  const saved = saveJobWithResult(first.id, sample, 1);
  assert.equal(first.changed, true);
  assert.deepEqual(saved, {
    id: first.id,
    changed: false,
    previousPublication: "published",
  });
  assert.equal(getAdminJobDetails(first.id)?.revision, 1);
  assert.equal(
    db()
      .$client.prepare("SELECT count(*) n FROM job_publications WHERE job_id=?")
      .get(first.id)?.n,
    1,
  );
  assert.equal(setJobPublication(first.id, "published", 1), "unchanged");
  assert.throws(() => saveJobWithResult(first.id, sample, 22), /cambió/);
});

test("se validan campos de selección y PDF; los reintentos conservan una sola postulación y el CV queda fuera de la ficha", async () => {
  const id = saveJob(undefined, sample);
  const job = jobDetails(id)!.job;
  const data = new FormData();
  data.set("name", "Ada");
  data.set("email", "Ada@empleo.example");
  data.set(
    "cv",
    new File(["%PDF-1.7\nregistro\n%%EOF"], "prueba.pdf", {
      type: "application/pdf",
    }),
  );
  await assert.rejects(() => parseApplicant(job, data), /Turnos/);
  data.set("field_0", "Inexistente");
  await assert.rejects(() => parseApplicant(job, data), /Turnos/);
  data.set("field_0", "Día");
  data.append("field_0", "Noche");
  const candidate = await parseApplicant(job, data);
  assert.deepEqual(candidate.answers[0].answer, ["Día", "Noche"]);
  saveApplication(id, 1, candidate);
  saveApplication(id, 1, candidate);
  assert.equal(
    db()
      .$client.prepare("SELECT COUNT(*) AS n FROM applications WHERE job_key=?")
      .get(id)?.n,
    1,
  );
  assert.equal("cv" in jobDetails(id)!.job, false);
  data.set("cv", new File(["not a pdf"], "fake.pdf"));
  await assert.rejects(() => parseApplicant(job, data), /PDF válido/);
  saveJob(id, { ...sample, status: "closed" }, 1);
  assert.throws(() => saveApplication(id, 1, candidate), /cambió/);
  deleteJob(id, 2);
  assert.equal(
    db()
      .$client.prepare("SELECT job_id FROM applications WHERE job_key=?")
      .get(id)?.job_id,
    null,
  );
});

test("la recepción limita el cuerpo antes de cargar todos los bytes en memoria", async () => {
  await assert.rejects(
    () =>
      readApplicantForm(
        new Request("http://localhost/", { method: "POST", body: "x" }),
      ),
    /formato/,
  );
  const req = new Request("http://localhost/", {
    method: "POST",
    body: "x",
    headers: {
      "content-type": "multipart/form-data; boundary=x",
      "content-length": String(MAX_MULTIPART + 1),
    },
  });
  await assert.rejects(() => readApplicantForm(req), /máximo/);

  const streamed = new Request("http://localhost/", {
    method: "POST",
    body: new Blob([new Uint8Array(MAX_MULTIPART + 1)]),
    headers: { "content-type": "multipart/form-data; boundary=x" },
  });
  assert.equal(streamed.headers.has("content-length"), false);
  await assert.rejects(() => readApplicantForm(streamed), { status: 413 });
});

test("el formulario de origen usa un solo juego de datos de contacto y carga de CV", async () => {
  const job = {
    ...sample,
    id: "caseros",
    fields: [
      { label: "Correo electrónico", type: "email", required: true },
      { label: "Apellido y nombre", type: "text", required: true },
      { label: "Número de teléfono", type: "text", required: true },
      {
        label: "Días disponibles",
        type: "checkbox",
        required: true,
        options: ["Lunes", "Martes"],
      },
      { label: "Adjuntá tu CV", type: "file", required: true },
    ],
  };
  const data = new FormData();
  data.set("name", "Ana de Prueba");
  data.set("email", "ana@example.test");
  data.set("phone", "+54 11 2345-6789");
  data.append("field_3", "Lunes");
  data.append("field_3", "Martes");
  data.set("cv", new File(["%PDF-1.7\n%%EOF"], "cv.pdf"));
  const candidate = await parseApplicant(job, data);
  assert.deepEqual(
    candidate.answers.map((x) => x.answer),
    [
      "ana@example.test",
      "Ana de Prueba",
      "+54 11 2345-6789",
      ["Lunes", "Martes"],
    ],
  );
  assert.equal(candidate.name, "Ana de Prueba");
});

test("los errores reiterados de login tienen una ventana de espera y no crean sesiones", async () => {
  const username = "equipo";
  const password = "clave-sintetica-de-prueba";
  const { origin } = configureTestAuth(username, password);
  const headers = new Headers({ origin });
  const database = db();
  database
    .insert(loginFailures)
    .values({ scope: "better-auth", count: 11, since: Date.now() })
    .run();

  assert.equal(await signInWithPassword({ username, password: "credencial-incorrecta-de-prueba" }, headers), false);
  assert.equal(await signInWithPassword({ username, password }, headers), false);
  assert.equal(database.select().from(authSessions).all().length, 0);

  database.update(loginFailures).set({ since: Date.now() - 5 * 60 * 1000 }).run();
  assert.equal(await signInWithPassword({ username, password }, headers), true);
  assert.equal(database.select().from(authSessions).all().length, 1);
});

test("el inicio de sesión administrativo requiere un rol de administrador vigente", async () => {
  const username = "lectora";
  const password = "clave-sintetica-de-lectura";
  const { origin } = configureTestAuth("equipo", "clave-sintetica-de-prueba");
  const { user } = await getAuth()!.api.createUser({
    body: {
      email: "lectora@example.test",
      name: "Lectora",
      password,
      role: "user",
      data: { username },
    },
  });

  const headers = new Headers({ origin });
  assert.equal(await signInWithPassword({ username, password }, headers), false);
  const sessions = db()
    .select({ userId: authSessions.userId })
    .from(authSessions)
    .all();
  assert.ok(sessions.every(({ userId }) => userId !== user.id));
});

test("valida correo, teléfono y fechas del formulario antes de guardar", async () => {
  const { parseAnswers } = await import("../src/services/applications/answers");
  const fields = [
    { label: "Fecha de nacimiento", type: "date", required: true },
    { label: "Email", type: "text", required: true },
    { label: "Número de teléfono", type: "text", required: true },
  ];
  const answers = new FormData();
  answers.set("field_0", "2000-02-29");
  answers.set("email", "ejemplo@example.org");
  answers.set("phone", "+54 (11) 2345-6789");
  assert.equal(parseAnswers(fields, answers).length, 3);
  for (const [key, value] of [
    ["field_0", "2001-02-29"],
    ["field_0", "9999-12-31"],
    ["email", "nombre@"],
    ["phone", "1234"],
    ["phone", "11abc4567890"],
  ]) {
    const original = String(answers.get(key));
    answers.set(key, value);
    assert.throws(() => parseAnswers(fields, answers));
    answers.set(key, original);
  }
});

test("Borrador, publicación, archivo y restauración respetan visibilidad, revisión y avisos", () => {
  const id = saveJob(undefined, { ...sample, publication: "draft" });
  const events = () =>
    Number(
      db()
        .$client.prepare(
          "SELECT COUNT(*) n FROM job_publications WHERE job_id=?",
        )
        .get(id)?.n,
    );
  const publicPresence = (visible: boolean) => {
    assert.equal(!!getJob(id), visible);
    assert.equal(!!jobDetails(id), visible);
    assert.equal(
      listJobs().some((j) => j.id === id),
      visible,
    );
    if (!visible) assert.equal(getSourceUrl(id), null);
  };
  const candidate = {
    name: "QA",
    email: "qa@example.test",
    phone: "",
    answers: [],
    cv: new Uint8Array([0]),
  };
  publicPresence(false);
  assert.equal(events(), 0);
  assert.equal(listAdminJobs().find((j) => j.id === id)?.publication, "draft");
  assert.throws(() => saveApplication(id, 1, candidate));
  saveJob(id, { ...sample, title: "Editada" }, 1);
  assert.equal(getAdminJobDetails(id)?.publication, "draft");
  assert.equal(events(), 0);
  saveJob(id, { ...sample, title: "Lista", publication: "published" }, 2);
  publicPresence(true);
  assert.equal(events(), 1);
  setJobPublication(id, "published", 3);
  assert.equal(getAdminJobDetails(id)?.revision, 3);
  assert.equal(events(), 1);
  saveApplication(id, 3, candidate);
  setJobPublication(id, "archived", 3);
  publicPresence(false);
  assert.throws(() =>
    saveApplication(id, 4, { ...candidate, email: "otra@example.test" }),
  );
  assert.throws(() => saveJob(id, sample, 4), /archivada/);
  assert.throws(() => setJobPublication(id, "published", 4), /borrador/);
  assert.throws(() => setJobPublication(id, "draft", 3), /cambió/);
  assert.equal(getAdminJobDetails(id)?.revision, 4);
  setJobPublication(id, "draft", 4);
  publicPresence(false);
  assert.equal(events(), 1);
  setJobPublication(id, "published", 5);
  publicPresence(true);
  assert.equal(events(), 2);
  assert.equal(
    db()
      .$client.prepare("SELECT COUNT(*) n FROM applications WHERE job_id=?")
      .get(id)?.n,
    1,
  );
});

test("el filtro del panel conserva las ofertas eliminadas con postulaciones", () => {
  const title = "Oferta eliminada de prueba";
  const id = saveJob(undefined, { ...sample, title });
  saveApplication(id, 1, {
    name: "Postulante de prueba",
    email: "filtro@example.test",
    phone: "",
    answers: [],
    cv: new Uint8Array(),
  });
  deleteJob(id, 1);

  const result = listAdminApplications({
    q: "",
    oferta: id,
    estado: "",
    pagina: "1",
    sort: { orden: "fecha", dir: "desc" },
  });
  assert.equal(result.total, 1);
  assert.equal(result.results[0]?.job_title, title);
  assert.ok(result.options.some((option) => option.key === id && option.title === title + " (eliminada)"));
});
