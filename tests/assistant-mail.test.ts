import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ask } from "../src/services/assistant";
import { visitor } from "../src/services/identity";
import { suggestions } from "../src/services/questions";
import type { Job } from "../src/lib/job-model";

function fixture() {
  const database = new DatabaseSync(":memory:");
  database.exec(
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
      database.prepare("SELECT COUNT(*) n FROM assistant_answers").get()?.n,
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
      database.prepare("SELECT COUNT(*) n FROM assistant_answers").get()?.n,
      2,
    );
    assert.equal(
      database
        .prepare("SELECT COUNT(*) n FROM assistant_visitors WHERE token_hash=?")
        .get(session.token)?.n,
      0,
    );
  } finally {
    database.close();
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
    database.close();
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
                text: JSON.stringify([
                  { id: "r", quote: "Atención presencial" },
                  { id: "r", quote: "Recepción" },
                  { id: "r", quote: "Sueldo garantizado" },
                  { id: "desconocida", quote: "Oferta inventada" },
                ]),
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
  await ask(database, session.id, "¿Dónde queda recepción?", [
    { ...job, description: "Sólo atención telefónica" },
  ]);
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
    database.close();
  }
});
