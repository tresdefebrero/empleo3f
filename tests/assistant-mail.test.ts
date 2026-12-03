import { test } from "node:test";
import assert from "node:assert/strict";
import { drizzle } from "drizzle-orm/node-sqlite";
import { ask } from "../src/services/assistant/assistant";
import { suggestions } from "@/constants/assistant/questions";
import { visitor } from "../src/services/assistant/identity";

import type { Job } from "../src/lib/offers/job-model";

function fixture() {
  const database = drizzle(":memory:");
  database.$client.exec(
    "PRAGMA foreign_keys=ON; CREATE TABLE jobs(id TEXT PRIMARY KEY,title TEXT,status TEXT,publication TEXT DEFAULT 'published'); CREATE TABLE job_publications(id INTEGER PRIMARY KEY,job_id TEXT,title TEXT);",
  );
  return database;
}
test("Las sugerencias son ilimitadas y cada cookie anónima conserva su cuota en el servidor", async () => {
  const database = fixture(),
    session = visitor(database);
  try {
    assert.ok(session.token);
    for (let i = 0; i < 5; i++)
      assert.ok(await ask(database, session.id, suggestions[0], []));
    assert.equal(
      database.$client.prepare("SELECT COUNT(*) n FROM assistant_answers").get()
        ?.n,
      1,
    );
    assert.equal(visitor(database, session.token).id, session.id);
    const attempts = await Promise.all(
      Array.from({ length: 5 }, () =>
        ask(database, session.id, "¿Hay ofertas de logística?", []),
      ),
    );
    assert.equal(attempts.filter(Boolean).length, 3);
    assert.equal(attempts.filter((a) => !a).length, 2);
    assert.ok(await ask(database, session.id, suggestions[0], []));
    const other = visitor(database);
    assert.ok(await ask(database, other.id, "¿Hay ofertas de logística?", []));
    assert.notEqual(other.id, session.id);
    assert.equal(
      database.$client.prepare("SELECT COUNT(*) n FROM assistant_answers").get()
        ?.n,
      2,
    );
    assert.equal(
      database.$client
        .prepare("SELECT COUNT(*) n FROM assistant_visitors WHERE token_hash=?")
        .get(session.token)?.n,
      0,
    );
  } finally {
    database.$client.close();
  }
});
test("El modelo sólo puede citar fichas del catálogo y la caché caduca cuando cambian", async (t) => {
  const database = fixture();
  const session = visitor(database);
  const oldKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-only";
  t.after(() => {
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
    database.$client.close();
  });
  const job: Job = {
    id: "r",
    title: "Recepción",
    location: "Caseros",
    description: "Atención presencial",
    source: "Oficina",
    status: "open",
    fields: [],
  };
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify({
                  supported: true,
                  text: "La ficha de recepción indica atención presencial.",
                  refs: [
                    { id: "job:r", quote: "Atención presencial" },
                    { id: "job:r", quote: "Recepción" },
                  ],
                }),
              },
            ],
          },
        },
      ],
    }),
  );
  const first = await ask(database, session.id, "¿Dónde queda recepción?", [
    job,
  ]);
  assert.ok(first);
  assert.equal(first.answer.links.length, 1);
  assert.equal(first.answer.links[0].detail, "Atención presencial");
  assert.doesNotMatch(JSON.stringify(first.answer), /garantizado|inventada/);
  assert.deepEqual(
    (await ask(database, session.id, "¿Dónde queda recepción?", [job])) &&
      mock.mock.callCount(),
    1,
  );
  const updated = await ask(database, session.id, "¿Dónde queda recepción?", [
    { ...job, description: "Sólo atención telefónica" },
  ]);
  assert.doesNotMatch(JSON.stringify(updated?.answer), /Atención presencial/i);
  assert.equal(mock.mock.callCount(), 2);
});

test("Una consulta de atención presencial no devuelve vacantes aunque existan", async () => {
  const database = fixture();
  try {
    const job: Job = {
      id: "1512",
      title: "Operario de logística",
      location: "Caseros",
      description: "Trabajo presencial",
      source: "Oficina",
      status: "open",
      fields: [],
    };
    const result = await ask(
      database,
      visitor(database).id,
      "where can i go and check",
      [job],
    );
    assert.ok(result);
    assert.ok(
      result.answer.copies?.some((item) => item.value.includes("Alberdi 4840")),
    );
    assert.ok(result.answer.links.some((item) => item.href === "/#ofertas"));
    assert.ok(
      result.answer.links.every((item) => !item.href.startsWith("/ofertas/")),
    );
  } finally {
    database.$client.close();
  }
});

test("Las consultas desconocidas derivan a una persona sin convertir una coincidencia incidental en una oferta", async (t) => {
  const db = fixture();
  t.after(() => db.$client.close());
  const job: Job = {
    id: "1513",
    title: "Chofer",
    location: "Caseros",
    description:
      "Edad mínima: 21 años. Experiencia con camiones. Disponibilidad para trabajar con bancos.",
    source: "Oficina",
    status: "open",
    fields: [],
  };
  const askOnce = async (q: string, jobs = [job]) =>
    (await ask(db, visitor(db).id, q, jobs))!.answer;
  for (const q of [
    "que edad tenes",
    "¿Cuántos años tienes?",
    "¿Quién decide las elecciones?",
    "¿Dónde puedo ir a cenar?",
    "¿A qué hora cierran los bancos?",
    "¿Qué son las alertas meteorológicas?",
    "¿Cómo funciona WhatsApp?",
    "Cómo reparar un camión",
    "¿Qué es un curso?",
    "¿Cuánto cuesta una casa en Caseros?",
  ]) {
    const answer = await askOnce(q);
    assert.match(answer.text, /No estoy seguro/, q);
    assert.deepEqual(
      answer.links.map((a) => a.href),
      ["https://wa.me/5491131824779"],
      q,
    );
  }
  assert.match(
    (await askOnce("¿Qué edad piden para trabajar?")).text,
    /qué oferta/i,
  );
  const age = await askOnce("¿Qué edad piden para el puesto 1513?");
  assert.equal(age.links[0].detail, "Edad mínima: 21 años.");
  assert.match(
    (
      await askOnce("¿Qué edad piden para chofer?", [
        { ...job, description: "Mayor de 3 años de experiencia." },
      ])
    ).text,
    /no especifica/i,
  );
  assert.equal(
    (await askOnce("¿Hay empleos en Caseros?")).links[0].href,
    "/ofertas/1513",
  );
  assert.match(
    (await askOnce("Busco ofertas de plomería")).text,
    /No encontré/,
  );
  assert.equal(
    (await askOnce("¿En la oficina me ayudan a armar mi CV en persona?"))
      .links[1].label,
    "Cómo llegar",
  );
  assert.equal(
    (await askOnce("¿Dónde están las preguntas frecuentes?")).links[0].href,
    "/ayuda#preguntas",
  );
  assert.equal(
    (await askOnce("¿Dónde encuentro el glosario?")).links[0].href,
    "/ayuda#glosario",
  );
  for (const q of [
    "como armar mi cv",
    "¿Dónde genero un prompt para mi currículum?",
  ])
    assert.ok((await askOnce(q)).links.some((x) => x.href === "/ayuda/cv"));
});

test("Gemini responde una consulta libre sobre el portal y comparte la caché de preguntas equivalentes", async (t) => {
  const database = fixture();
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-only";
  t.after(() => {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
    database.$client.close();
  });
  const mock = t.mock.method(globalThis, "fetch", async () =>
    Response.json({
      candidates: [
        {
          content: {
            parts: [
              {
                text: JSON.stringify({
                  supported: true,
                  text: "Podés ir a la Oficina de Empleo para recibir orientación.",
                  refs: [{ id: "human", quote: "Para pedir atención humana" }],
                }),
              },
            ],
          },
        },
      ],
    }),
  );
  const first = visitor(database);
  const second = visitor(database);
  const asked = await Promise.all([
    ask(database, first.id, "¿Dónde queda la Oficina de Empleo?", []),
    ask(
      database,
      second.id,
      "¿Cuál es la dirección de la oficina de empleo?",
      [],
    ),
  ]);
  assert.equal(mock.mock.callCount(), 1);
  assert.equal(
    asked[0]?.answer.text,
    "Podés ir a la Oficina de Empleo para recibir orientación.",
  );
  assert.deepEqual(asked[0]?.answer, asked[1]?.answer);
  await ask(database, first.id, suggestions[0], []);
  assert.equal(mock.mock.callCount(), 1);
});
