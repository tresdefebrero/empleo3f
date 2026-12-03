import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ask } from "../src/services/assistant";
import { visitor } from "../src/services/identity";
import {
  subscribe,
  confirm,
  unsubscribe,
  drain,
  type Message,
} from "../src/services/subscriptions";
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
test("Confirmación, nuevas publicaciones, entrega reintentable y baja", async () => {
  const database = fixture(),
    now = Date.now(),
    mail: Message[] = [];
  const send = async (message: Message) => {
    mail.push(message);
  };
  subscribe(database, "a@example.test", now);
  subscribe(database, "a@example.test", now + 10);
  database.exec(
    "INSERT INTO jobs(id,title,status) VALUES('1','Primera','open'); INSERT INTO job_publications VALUES(1,'1','Primera');",
  );
  await drain(database, send, now);
  assert.equal(mail.length, 1);
  const raw = mail[0].text.match(/token=([a-f0-9]{64})/)?.[1];
  assert.ok(raw);
  assert.equal(confirm(database, "incorrecto", now), false);
  assert.equal(confirm(database, raw, now), true);
  assert.equal(confirm(database, raw, now), false);
  await drain(database, send, now);
  assert.equal(mail.length, 1);
  database.exec(
    "INSERT INTO jobs(id,title,status) VALUES('2','Segunda','open'); INSERT INTO job_publications VALUES(2,'2','Segunda');",
  );
  assert.equal(
    (
      await drain(
        database,
        async () => {
          throw Error("offline");
        },
        now,
      )
    ).failed,
    1,
  );
  await drain(database, send, now + 31000);
  await drain(database, send, now + 32000);
  assert.equal(mail.length, 2);
  assert.match(mail[1].text, /\/ofertas\/2/);
  const unsub = mail[1].text.match(/token=([a-f0-9]{64})/)?.[1];
  assert.ok(unsub);
  unsubscribe(database, unsub);
  database.exec(
    "INSERT INTO jobs(id,title,status) VALUES('3','Tercera','open'); INSERT INTO job_publications VALUES(3,'3','Tercera');",
  );
  await drain(database, send, now + 33000);
  assert.equal(mail.length, 2);
  database.close();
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

test("Los sectores se activan con confirmación, se conservan las alertas heredadas y se verifican reintentos", async () => {
  const database = fixture(),
    now = Date.now(),
    mail: Message[] = [];
  try {
    database.exec(`CREATE TABLE subscribers(id INTEGER PRIMARY KEY AUTOINCREMENT,email TEXT NOT NULL UNIQUE,verified INTEGER NOT NULL DEFAULT 0,confirmation TEXT,requested_at INTEGER NOT NULL,unsubscribe TEXT NOT NULL,after_publication INTEGER NOT NULL DEFAULT 0);
      INSERT INTO subscribers(email,verified,requested_at,unsubscribe) VALUES('legacy@example.test',1,0,'legacy-token');`);
    const send = async (m: Message) => {
      mail.push(m);
    };
    const tokens = () =>
      mail
        .filter(
          (m) =>
            m.to === "target@example.test" &&
            m.text.includes("?token=") &&
            !m.subject.startsWith("Nueva"),
        )
        .map((m) => m.text.match(/token=([a-f0-9]{64})/)![1]);
    const publish = (id: number, title: string) => {
      database
        .prepare("INSERT INTO jobs(id,title,status) VALUES(?,?,'open')")
        .run(String(id), title);
      database
        .prepare("INSERT INTO job_publications VALUES(?,?,?)")
        .run(id, String(id), title);
    };
    subscribe(database, "target@example.test", now, ["Logística", "Industria"]);
    await drain(database, send, now);
    assert.match(mail[0].text, /Industria, Logística/);
    assert.ok(confirm(database, tokens()[0], now));
    publish(1, "Chofer");
    publish(2, "Cocinero");
    publish(3, "Operario de producción");
    await drain(database, send, now);
    const alerts = (to: string) =>
      mail
        .filter((m) => m.to === to && m.subject.startsWith("Nueva"))
        .map((m) => m.subject);
    assert.deepEqual(alerts("target@example.test"), [
      "Nueva búsqueda: Chofer",
      "Nueva búsqueda: Operario de producción",
    ]);
    assert.equal(alerts("legacy@example.test").length, 3);
    subscribe(database, "target@example.test", now + 1, ["Gastronomía"]);
    await drain(database, send, now + 1);
    publish(4, "Cocinera");
    publish(5, "Chofer de reparto");
    await drain(database, send, now + 2);
    assert.equal(
      alerts("target@example.test").at(-1),
      "Nueva búsqueda: Chofer de reparto",
    );
    assert.ok(
      !alerts("target@example.test").includes("Nueva búsqueda: Cocinera"),
    );
    assert.equal(confirm(database, "no-valido", now + 2), false);
    assert.ok(confirm(database, tokens()[1], now + 3));
    publish(6, "Cocinero de turno");
    publish(7, "Chofer de turno");
    await drain(database, send, now + 4);
    assert.equal(
      alerts("target@example.test").at(-1),
      "Nueva búsqueda: Cocinero de turno",
    );
    assert.ok(
      !alerts("target@example.test").includes(
        "Nueva búsqueda: Chofer de turno",
      ),
    );
    assert.equal(alerts("legacy@example.test").length, 7);
    subscribe(database, "target@example.test", now + 5, []);
    await drain(database, send, now + 5);
    assert.ok(confirm(database, tokens()[2], now + 6));
    publish(8, "Chofer nocturno");
    await drain(database, send, now + 7);
    assert.equal(
      alerts("target@example.test").at(-1),
      "Nueva búsqueda: Chofer nocturno",
    );
    assert.throws(() =>
      subscribe(database, "a@example.test", now, ["Sector inventado"]),
    );
  } finally {
    database.close();
  }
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

test("Los avisos pendientes no se entregan si se archiva o despublica la vacante; republicar genera un solo aviso", async () => {
  const database = fixture(),
    now = Date.now(),
    mail: Message[] = [];
  const send = async (m: Message) => {
    mail.push(m);
  };
  try {
    subscribe(database, "persona@example.test", now);
    await drain(database, send, now);
    const token = mail[0].text.match(/token=([a-f0-9]{64})/)![1];
    assert.ok(confirm(database, token, now));
    database.exec(
      `INSERT INTO jobs(id,title,status) VALUES('a','Chofer','open'); INSERT INTO job_publications VALUES(1,'a','Chofer');`,
    );
    await drain(
      database,
      async () => {
        throw Error("Temporal");
      },
      now,
    );
    database.exec("UPDATE jobs SET publication='archived' WHERE id='a'");
    await drain(database, send, now + 31000);
    assert.equal(mail.length, 1);
    database.exec("UPDATE jobs SET publication='draft' WHERE id='a'");
    await drain(database, send, now + 32000);
    assert.equal(mail.length, 1);
    database.exec(
      "UPDATE jobs SET publication='published' WHERE id='a'; INSERT INTO job_publications VALUES(2,'a','Chofer')",
    );
    await drain(database, send, now + 33000);
    assert.equal(mail.length, 2);
    database.exec(
      "INSERT INTO job_publications VALUES(3,'a','Chofer'); INSERT INTO job_publications VALUES(4,'a','Chofer')",
    );
    await drain(database, send, now + 34000);
    assert.equal(mail.length, 3);
  } finally {
    database.close();
  }
});
