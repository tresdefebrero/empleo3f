import type { Job } from "@/types/offers/offer";
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateAnswer } from "../src/services/assistant/gemini-answer";

test("Gemini sólo admite referencias conocidas, citas literales y navegación generada por el portal", async (t) => {
  const old = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test";
  t.after(() => {
    if (old === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = old;
  });
  const job: Job = {
    id: "9",
    title: "Operario",
    location: "Caseros",
    description: "Horario diurno.",
    source: "Oficina",
    status: "open",
    fields: [],
  };
  const valid = {
    supported: true,
    text: "La ficha indica horario diurno.",
    refs: [{ id: "job:9", quote: "Horario diurno." }],
  };
  let result: unknown = valid;
  let payload = "";
  t.mock.method(globalThis, "fetch", async (_: unknown, init: RequestInit) => {
    payload = String(init.body);
    return Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(result) }] } }],
    });
  });
  const ask = () =>
    generateAnswer(
      "Operario",
      [
        job,
        { ...job, id: "oculta", status: "closed", title: "Puesto retirado" },
      ],
      [
        { question: "Mi correo es privado@example.org", offerIds: ["9"] },
        { question: "Qué puestos hay", offerIds: ["9", "oculta"] },
      ],
    );
  const first = await ask();
  assert.deepEqual(first?.links, [
    { href: "/ofertas/operario-9", label: "Operario", detail: "Horario diurno." },
  ]);
  assert.doesNotMatch(payload, /privado@example|Puesto retirado|oculta/);
  for (const invalid of [
    { ...valid, supported: false },
    { ...valid, refs: [{ id: "job:inexistente", quote: "Horario diurno." }] },
    { ...valid, refs: [{ id: "job:9", quote: "Trabajo remoto garantizado." }] },
    { ...valid, text: "Revisá http://sitio.example/puestos." },
    { ...valid, text: "El salario es 50000." },
    null,
  ]) {
    result = invalid;
    assert.equal(await ask(), undefined);
  }
});
