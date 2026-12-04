import type { Message } from "@/types/mail/message";
import assert from "node:assert/strict";
import test from "node:test";
import { drizzle } from "drizzle-orm/node-sqlite";
import { migrateDatabase } from "@/database/migrate";
import { subscribe, unsubscribe, confirmSubscription } from "@/services/subscriptions/subscriber";
import { drainSubscriptionMail } from "@/services/subscriptions/outbox";
import { readNewsletterFrequency, setNewsletterFrequency } from "@/services/subscriptions/schedule";

const day = 86400000;
const monday = Date.parse("2026-12-07T09:00:00-03:00");
function fixture() {
  const db = drizzle(":memory:");
  migrateDatabase(db);
  const messages: Message[] = [];
  const send = async (m: Message) => {
    messages.push(m);
  };
  const run = (now: number) => drainSubscriptionMail(db, send, now);
  const publish = (
    id: string,
    title: string,
    when: number,
    status = "open",
    publication = "published",
  ) => {
    db.$client
      .prepare(
        `INSERT INTO jobs(id,title,description,location,source,status,publication,fields)
        VALUES(?,?,'','Caseros','Oficina',?,?,'[]')
        ON CONFLICT(id) DO UPDATE SET title=excluded.title,status=excluded.status,publication=excluded.publication`,
      )
      .run(id, title, status, publication);
    db.$client
      .prepare(
        "INSERT INTO job_publications(job_id,title,created_at) VALUES(?,?,?)",
      )
      .run(
        id,
        title,
        new Date(when).toISOString().slice(0, 19).replace("T", " "),
      );
  };
  const register = async (
    email: string,
    now: number,
    categories: string[] = [],
  ) => {
    subscribe(db, email, now, categories);
    await run(now);
    const mail = messages.findLast(
      (m) => m.to === email && m.subject.startsWith("Confirmá"),
    )!;
    const token = mail.text.match(/token=([a-f0-9]{64})/)![1];
    assert.equal(confirmSubscription(db, "incorrecto", now), false);
    assert(confirmSubscription(db, token, now));
    assert(!confirmSubscription(db, token, now));
  };
  const digests = (email: string) =>
    messages.filter((m) => m.to === email && m.subject.includes("Boletín"));
  return { db, publish, run, register, digests, messages, send };
}
test("El boletín diario agrupa por sector a las 09 argentinas; excluye anteriores, no verificadas, cerradas y canceladas", async (t) => {
  const { db, publish, run, register, digests, messages } = fixture();
  t.after(() => db.$client.close());
  const email = "target@example.test";
  const at = monday - 3600000;
  assert.equal(readNewsletterFrequency(db), "daily");
  publish("antigua", "Chofer antiguo", at - 1);
  await register(email, at, ["Logística"]);
  await register("todos@example.test", at);
  subscribe(db, "pendiente@example.test", at);
  await run(at);
  assert.throws(() =>
    subscribe(db, "invalido@example.test", at, ["inexistente"]),
  );
  publish("a", "Chofer de reparto", at + 1);
  publish("b", "Chofer de camión", at + 2);
  publish("c", "Cocinera", at + 3);
  publish("z", "Chofer cerrado", at + 4, "closed");
  publish("w", "Chofer oculto", at + 5, "open", "draft");
  await run(monday - 1);
  assert.equal(digests(email).length, 0);
  await Promise.all([run(monday), run(monday)]);
  await run(monday + 1);
  assert.equal(digests(email).length, 1);
  const text = digests(email)[0].text;
  assert.match(text, /Chofer de reparto/);
  assert.match(text, /Chofer de camión/);
  assert.doesNotMatch(text, /Cocinera|antiguo|cerrado|oculto/);
  assert.match(digests("todos@example.test")[0].text, /Cocinera/);
  assert.equal(digests("pendiente@example.test").length, 0);
  // Requested preference changes cannot take effect before verification.
  subscribe(db, email, monday + 10, ["Gastronomía"]);
  await run(monday + 10);
  publish("d", "Cocinero nuevo", monday + 1000);
  publish("e", "Chofer nuevo", monday + 2000);
  await run(monday + day);
  assert.match(digests(email)[1].text, /Chofer nuevo/);
  assert.doesNotMatch(digests(email)[1].text, /Cocinero nuevo/);
  const verification = messages.findLast(
    (m) => m.to === email && m.subject.startsWith("Confirmá"),
  )!;
  assert(
    confirmSubscription(
      db,
      verification.text.match(/token=([a-f0-9]{64})/)![1],
      monday + day,
    ),
  );
  publish("f", "Cocinero de turno", monday + day + 1000);
  await run(monday + 2 * day);
  assert.match(digests(email)[2].text, /Cocinero de turno/);
  await run(monday + 3 * day);
  assert.equal(digests(email).length, 3);
  const personalToken = text.match(/token=([a-f0-9]{64})/)![1];
  const otherToken =
    digests("todos@example.test")[0].text.match(/token=([a-f0-9]{64})/)![1];
  assert.notEqual(personalToken, otherToken);
  assert.equal(unsubscribe(db, personalToken), true);
  assert.equal(unsubscribe(db, personalToken), false);
  assert.ok(
    db.$client
      .prepare("SELECT 1 FROM subscribers WHERE unsubscribe=?")
      .get(otherToken),
  );
  publish("g", "Cocinero nocturno", monday + 3 * day + 1000);
  await run(monday + 4 * day);
  assert.equal(digests(email).length, 3);
});
test("Los cambios entre diario y semanal mantienen un cursor y recuperan novedades si el worker estuvo detenido", async (t) => {
  const { db, publish, run, register, digests } = fixture();
  t.after(() => db.$client.close());
  const email = "weekly@example.test";
  await register(email, monday - 3600000);
  publish("1", "Primera", monday - 1000);
  await run(monday);
  setNewsletterFrequency(db, "weekly");
  assert.equal(readNewsletterFrequency(db), "weekly");
  publish("2", "Segunda", monday + 1000);
  await run(monday + 6 * day);
  await run(monday + 7 * day - 1);
  assert.equal(digests(email).length, 1);
  publish("3", "Tercera", monday + 7 * day + 1000);
  await run(monday + 8 * day + 1000);
  assert.equal(digests(email).length, 2);
  assert.match(digests(email)[1].subject, /semanal/);
  assert.match(digests(email)[1].text, /Segunda/);
  assert.doesNotMatch(digests(email)[1].text, /Primera|Tercera/);
  setNewsletterFrequency(db, "daily");
  await run(monday + 8 * day + 2000);
  assert.equal(digests(email).length, 3);
  assert.match(digests(email)[2].text, /Tercera/);
  assert.doesNotMatch(digests(email)[2].text, /Primera|Segunda/);
  setNewsletterFrequency(db, "weekly");
  setNewsletterFrequency(db, "daily");
  await run(monday + 8 * day + 3000);
  assert.equal(digests(email).length, 3);
});
test("Los reintentos conservan idempotencia y revalidan publicaciones y bajas", async (t) => {
  const { db, publish, run, register, digests, send } = fixture();
  t.after(() => db.$client.close());
  const email = "retry@example.test";
  await register(email, monday - 60000);
  publish("1", "Chofer", monday - 5000);
  publish("2", "Recepción", monday - 1000);
  let key = "";
  const failure = await drainSubscriptionMail(
    db,
    async (_m, id) => {
      key = id;
      throw Error("Temporal");
    },
    monday,
  );
  assert.equal(failure.failed, 1);
  db.$client.exec("UPDATE jobs SET publication='archived' WHERE id='1'");
  await drainSubscriptionMail(
    db,
    async (m, id) => {
      assert.equal(id, key);
      await send(m);
    },
    monday + 31000,
  );
  await run(monday + 32000);
  assert.equal(digests(email).length, 1);
  assert.match(digests(email)[0].text, /Recepción/);
  assert.doesNotMatch(digests(email)[0].text, /Chofer/);
  publish("1", "Chofer republicado", monday + 40000);
  publish("1", "Chofer republicado", monday + 50000);
  await run(monday + day);
  assert.equal(digests(email)[1].text.match(/Chofer republicado/g)?.length, 1);
  publish("3", "Recepción nueva", monday + day + 1000);
  await drainSubscriptionMail(
    db,
    async () => {
      throw Error("Temporal");
    },
    monday + 2 * day,
  );
  unsubscribe(db, digests(email)[0].text.match(/token=([a-f0-9]{64})/)![1]);
  await run(monday + 2 * day + 31000);
  assert.equal(digests(email).length, 2);
});
test("Un pendiente heredado se agrupa con las novedades sin reenviar lo ya entregado", async (t) => {
  const { db, publish, run, digests } = fixture();
  t.after(() => db.$client.close());
  const email = "legacy@example.test";
  db.$client
    .exec(`INSERT INTO subscribers(id,email,verified,requested_at,unsubscribe,after_publication)
      VALUES(1,'legacy@example.test',1,0,'token',2);
      INSERT INTO mail_outbox(subscriber,kind,event,sent) VALUES(1,'job',1,1),(1,'job',2,0);`);
  publish("old", "Anterior", monday - 20000);
  publish("pending", "Pendiente", monday - 15000);
  publish("unqueued", "Sin encolar", monday - 14000);
  await run(monday - 5000);
  publish("new", "Nueva", monday - 1000);
  await run(monday);
  assert.equal(digests(email).length, 1);
  assert.match(digests(email)[0].text, /Nueva/);
  assert.match(digests(email)[0].text, /Pendiente/);
  assert.match(digests(email)[0].text, /Sin encolar/);
  assert.doesNotMatch(digests(email)[0].text, /Anterior/);
});

test("Las suscripciones DEMO quedan fuera de la cola y la entrega", async (t) => {
  const { db, publish, run, register, messages, digests } = fixture();
  t.after(() => db.$client.close());
  const demoEmail = "demo-suscripcion-001@demo.empleo3f.invalid";
  const realEmail = "lector@example.test";
  const before = monday - 60000;
  await register(realEmail, before);
  const row = db.$client
    .prepare(
      "INSERT INTO subscribers(email,verified,requested_at,unsubscribe) VALUES(?,1,?,'') RETURNING id",
    )
    .get(demoEmail, before)!;
  subscribe(db, demoEmail, before, ["Logística"]);
  assert.equal(
    db.$client.prepare("SELECT count(*) AS total FROM mail_outbox WHERE subscriber=?").get(row.id)?.total,
    0,
  );
  publish("real", "Chofer de reparto", monday - 1000);
  publish("demo-oferta-001", "Oferta ficticia · DEMO", monday - 500);
  await run(monday);
  assert.equal(digests(realEmail).length, 1);
  assert.match(digests(realEmail)[0].text, /Chofer de reparto/);
  assert.doesNotMatch(digests(realEmail)[0].text, /Oferta ficticia/);
  assert.equal(
    db.$client.prepare("SELECT count(*) AS total FROM mail_outbox WHERE subscriber=?").get(row.id)?.total,
    0,
  );

  // A queued digest is still discarded if it belongs to the demo domain.
  db.$client
    .prepare("INSERT INTO mail_outbox(subscriber,kind,event,secret) VALUES(?,'digest',?,?)")
    .run(row.id, monday, JSON.stringify({ start: 0, end: 1, frequency: "daily" }));
  assert.deepEqual(await run(monday + 1), { sent: 0, failed: 0 });
  assert.ok(messages.every(({ to }) => to !== demoEmail));
  assert.equal(unsubscribe(db, ""), false);
});
