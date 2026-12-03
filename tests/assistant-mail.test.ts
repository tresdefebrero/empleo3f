import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { ask } from "../src/services/assistant";
import { visitor, verifyCode, challenge } from "../src/services/identity";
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
    "PRAGMA foreign_keys=ON; CREATE TABLE jobs(id TEXT PRIMARY KEY,title TEXT,status TEXT); CREATE TABLE job_publications(id INTEGER PRIMARY KEY,job_id TEXT,title TEXT);",
  );
  return database;
}
test("Las sugerencias son ilimitadas y la cuota de preguntas propias persiste para el correo verificado", async () => {
  const database = fixture(),
    now = Date.now(),
    email = "persona@example.test";
  const jobs: Job[] = [
    {
      id: "mec",
      title: "Mecánica",
      location: "Caseros",
      description: "Mantenimiento de motores",
      source: "Oficina",
      status: "open",
      fields: [],
    },
  ];
  let last: Message | undefined;
  const inbox = async (message: Message) => {
    last = message;
  };
  visitor(database);
  const sample = "¿Hay mecánica?";
  assert.equal(await ask(database, null, sample, jobs), "verify");
  for (let i = 0; i < 5; i++)
    assert.ok(await ask(database, null, suggestions[0], jobs));
  assert.equal(
    database.prepare("SELECT COUNT(*) n FROM assistant_answers").get()?.n,
    1,
  );
  const id = challenge(database, email, now);
  assert.equal(challenge(database, email, now), id);
  await drain(database, inbox, now);
  const code = last?.text.match(/\b\d{6}\b/)?.[0];
  assert.ok(code);
  assert.equal(
    verifyCode(database, id, code === "111111" ? "222222" : "111111", now),
    undefined,
  );
  const session = verifyCode(database, id, code, now);
  assert.ok(session);
  assert.equal(verifyCode(database, id, code, now), undefined);
  const account = visitor(database, session, now).id;
  assert.ok(account);
  // Una vía de consulta local en este test evita dependencias externas.
  for (let i = 0; i < 3; i++)
    assert.ok(await ask(database, account, sample, []));
  assert.equal(await ask(database, account, sample, []), null);
  const second = challenge(database, email, now + 1000);
  await drain(database, inbox, now + 1000);
  const secondCode = last?.text.match(/\b\d{6}\b/)?.[0];
  assert.ok(secondCode);
  const session2 = verifyCode(database, second, secondCode, now + 1000);
  assert.ok(session2);
  assert.equal(visitor(database, session2, now + 1000).remaining, 0);
  assert.ok(await ask(database, account, suggestions[0], []));
  assert.equal(
    database.prepare("SELECT COUNT(*) n FROM assistant_answers").get()?.n,
    3,
  );
  database.close();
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
    "INSERT INTO jobs VALUES('1','Primera','open'); INSERT INTO job_publications VALUES(1,'1','Primera');",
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
    "INSERT INTO jobs VALUES('2','Segunda','open'); INSERT INTO job_publications VALUES(2,'2','Segunda');",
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
    "INSERT INTO jobs VALUES('3','Tercera','open'); INSERT INTO job_publications VALUES(3,'3','Tercera');",
  );
  await drain(database, send, now + 33000);
  assert.equal(mail.length, 2);
  database.close();
});

test("El modelo sólo puede citar fichas del catálogo y la caché caduca cuando cambian", async (t) => {
  const database = fixture();
  visitor(database);
  const oldKey = process.env.GEMINI_API_KEY;
  process.env.GEMINI_API_KEY = "test-only";
  t.after(() => {
    if (oldKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = oldKey;
    database.close();
  });
  database
    .prepare("INSERT INTO assistant_accounts(id) VALUES('verified')")
    .run();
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
  const first = await ask(database, "verified", "¿Dónde queda recepción?", [
    job,
  ]);
  assert.ok(first && first !== "verify");
  assert.equal(first.answer.links.length, 1);
  assert.match(first.answer.text, /Atención presencial/);
  assert.doesNotMatch(first.answer.text, /garantizado|inventada/);
  assert.deepEqual(
    (await ask(database, "verified", "¿Dónde queda recepción?", [job])) &&
      mock.mock.callCount(),
    1,
  );
  await ask(database, "verified", "¿Dónde queda recepción?", [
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
        .prepare("INSERT INTO jobs VALUES(?,?,'open')")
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
