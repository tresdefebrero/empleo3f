import assert from "node:assert/strict";
import { test } from "node:test";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrateDatabase } from "@/services/database/migrate";
import { ask } from "../src/services/assistant/assistant";
import { visitor } from "../src/services/assistant/identity";
import type { Job } from "../src/lib/offers/job-model";

test("Responde sobre el portal y las búsquedas sin confundir consultas específicas o ajenas", async (t) => {
  const db = drizzle(":memory:");
  migrateDatabase(db);
  t.after(() => db.$client.close());
  const job: Job = {
    id: "44",
    title: "Chofer",
    location: "Caseros",
    description: "Reparto local",
    source: "Oficina",
    status: "open",
    fields: [],
  };
  const answer = async (question: string) =>
    (await ask(db, visitor(db).id, question, [job]))!.answer;
  for (const q of [
    "tell me about this website",
    "How does this portal work?",
    "What’s this site for?",
    "¿Para qué sirve esta página?",
    "Contame sobre este sitio web",
  ]) {
    assert.deepEqual(
      (await answer(q)).links.map((l) => l.href),
      ["/#ofertas", "/ayuda/cv", "/#suscripcion"],
      q,
    );
  }
  for (const q of [
    "quiero buscar trajo",
    "quiero buscar tr ajo",
    "Busco trabajo",
    "Quisiera encontrar empleo",
    "I’m looking for a job",
    "What jobs are available?",
  ]) {
    assert.deepEqual(
      (await answer(q)).links.map((l) => l.href),
      ["/#ofertas"],
      q,
    );
  }
  for (const q of [
    "Quiero buscar trajo de chofer",
    "Busco trabajo en Caseros",
    "Looking for jobs in Caseros",
    "I’m looking for a job in Caseros",
  ])
    assert.equal((await answer(q)).links[0].href, "/ofertas/44", q);
  for (const q of [
    "Tell me about this website’s source code",
    "¿Quién trajo pizza?",
    "I want to find a hotel",
  ])
    assert.match((await answer(q)).text, /No estoy seguro/, q);
});
