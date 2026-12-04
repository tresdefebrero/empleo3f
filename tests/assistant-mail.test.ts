import type { Job } from "@/types/offers/offer";
import { test } from "node:test";
import assert from "node:assert/strict";
import { ask } from "../src/services/assistant/assistant";
import { suggestions } from "@/constants/assistant/questions";

test("El asistente reconoce saludos informales y repara una conversación sin ofrecer WhatsApp", async () => {
  const greeting = await ask("holacomo estas", []);
  assert.match(greeting.text, /Hola/);
  assert.deepEqual(greeting.links, []);
  const repair = await ask("no me estarias respondiendo bien", [], [
    { question: "holacomo estas", offerIds: [] },
  ]);
  assert.match(repair.text, /Entendí mal/);
  assert.deepEqual(repair.links, []);
});

test("Las respuestas se generan de nuevo y sólo citan las fichas vigentes", async (t) => {
  const oldKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-only";
  t.after(() => {
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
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
  const first = await ask("¿Dónde queda recepción?", [job]);
  assert.equal(first.links.length, 1);
  assert.equal(first.links[0].detail, "Atención presencial");
  assert.doesNotMatch(JSON.stringify(first), /garantizado|inventada/);
  await ask("¿Dónde queda recepción?", [job]);
  assert.equal(mock.mock.callCount(), 2);
  const updated = await ask("¿Dónde queda recepción?", [
    { ...job, description: "Sólo atención telefónica" },
  ]);
  assert.doesNotMatch(JSON.stringify(updated), /Atención presencial/i);
  assert.equal(mock.mock.callCount(), 3);
});

test("Una consulta de atención presencial no devuelve vacantes aunque existan", async () => {
  const job: Job = {
    id: "1512",
    title: "Operario de logística",
    location: "Caseros",
    description: "Trabajo presencial",
    source: "Oficina",
    status: "open",
    fields: [],
  };
  const result = await ask("where can i go and check", [job]);
  assert.ok(result.copies?.some((item) => item.value.includes("Alberdi 4840")));
  assert.ok(result.links.some((item) => item.href === "/#ofertas"));
  assert.ok(result.links.every((item) => !item.href.startsWith("/ofertas/")));
});

test("Las consultas desconocidas derivan a una persona sin convertir una coincidencia incidental en una oferta", async () => {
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
  const askOnce = (q: string, jobs = [job]) => ask(q, jobs);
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
    "/ofertas/chofer-1513",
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

test("Gemini responde una consulta libre sobre el portal y responde cada consulta actual", async (t) => {
  const previousKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-only";
  t.after(() => {
    if (previousKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = previousKey;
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
  const asked = await Promise.all([
    ask("¿Dónde queda la Oficina de Empleo?", []),
    ask("¿Cuál es la dirección de la oficina de empleo?", []),
  ]);
  assert.equal(mock.mock.callCount(), 2);
  assert.equal(asked[0].text, "Podés ir a la Oficina de Empleo para recibir orientación.");
  assert.deepEqual(asked[0], asked[1]);
  await ask(suggestions[0], []);
  assert.equal(mock.mock.callCount(), 2);
});
