import type { PriorTurn } from "@/types/assistant/contracts";
import type { Job } from "@/types/offers/offer";
import assert from "node:assert/strict";
import { test } from "node:test";
import { ask } from "../src/services/assistant/assistant";

test("Contacto, conversación y referencias usan sólo fichas públicas actuales", async () => {
  const job: Job = {
    id: "45",
    title: "Recepción",
    location: "Caseros",
    fields: [],
    status: "open",
    description: "Horario de 9 a 16.",
    source: "Oficina",
  };
  const jobs = [
    job,
    { ...job, id: "47", title: "Chofer" },
    { ...job, id: "48", status: "closed" as const },
  ];
  const answer = (q: string, prior: PriorTurn[] = []) => ask(q, jobs, prior);
  assert.match((await answer("Hola")).text, /Hola/);
  assert.match((await answer("muchas gracias")).text, /nada/);
  const named = await answer("quiero hablar con marte");
  assert.match(named.links[0].href, /wa.me/);
  assert.doesNotMatch(named.text, /marte/i);
  assert.match((await answer("¿Qué es Marte?")).text, /No estoy seguro/);
  const loc = await answer("y en Caseros", [
    { question: "quiero buscar trajo", offerIds: [] },
  ]);
  assert.equal(loc.links[0].href, "/ofertas/recepcion-45");
  assert.equal(
    (
      await answer("la tercera", [
        { question: "ofertas", offerIds: ["", "", "47"] },
      ])
    ).links[0].href,
    "/ofertas/chofer-47",
  );
  const turn = (...offerIds: string[]) => [
    { question: "Qué ofertas hay", offerIds },
  ];
  assert.equal(
    (
      await answer("¿Y en Caseros?", [
        { question: "Quiero buscar trajo de chofer", offerIds: ["47"] },
      ])
    ).links[0].href,
    "/ofertas/chofer-47",
  );
  assert.equal(
    (await answer("la segunda", turn("47", "45"))).links[0].href,
    "/ofertas/recepcion-45",
  );
  assert.equal(
    (await answer("la segunda", turn("45", "47"))).links[0].href,
    "/ofertas/chofer-47",
  );
  assert.equal(
    (await answer("la segunda", turn("48", "47"))).links[0].href,
    "/ofertas/chofer-47",
  );
  assert.equal(
    (await answer("¿Y el horario?", turn("45"))).links[0].detail,
    "Horario de 9 a 16.",
  );
  assert.match(
    (await answer("¿Y el horario?", turn("45", "47"))).text,
    /Cuál de estas/,
  );
  assert.equal(
    (await answer("¿Cómo me postulo?", turn("47"))).links[0].href,
    "/ofertas/chofer-47/postular",
  );
  assert.deepEqual(
    (await answer("la primera", turn("48"))).links.map((x) => x.href),
    ["/#ofertas"],
  );
  assert.match(
    (await answer("el clima?", [{ question: "qué edad tenés", offerIds: [] }]))
      .text,
    /No estoy seguro/,
  );
});
