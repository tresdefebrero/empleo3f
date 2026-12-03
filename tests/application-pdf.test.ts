import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { drizzle } from "drizzle-orm/node-sqlite";
import { PDFDocument, PDFName, PDFString, degrees } from "pdf-lib";
import {
  createApplicationPdf,
  createOfferApplicationsPdf,
} from "../src/services/applications/application-pdf";

test("individual and offer PDFs preserve original CV page sizes, safely export answers, and leave application state intact", async (t) => {
  const database = drizzle(":memory:");
  try {
    database.$client.exec(`CREATE TABLE jobs(id TEXT PRIMARY KEY,title TEXT);
      CREATE TABLE applications(id TEXT PRIMARY KEY,job_key TEXT,job_title TEXT,name TEXT,email TEXT,phone TEXT,created_at TEXT,reviewed_at TEXT,dismissed_at TEXT,answers TEXT,cv BLOB);
      INSERT INTO jobs VALUES('123','Técnico de producción'),('empty','Sin candidaturas');`);
    const cv = await PDFDocument.create();
    const first = cv.addPage([240, 320]);
    first.drawText("Curriculum - primera pagina", { x: 10, y: 260, size: 10 });
    const second = cv.addPage([320, 240]);
    second.setRotation(degrees(90));
    second.drawText("Segunda pagina", { x: 15, y: 100, size: 10 });
    const action = cv.context.obj({
      S: "URI",
      URI: PDFString.of("https://example.invalid/"),
    });
    first.node.set(PDFName.of("AA"), cv.context.obj({ O: action }));
    const cvBytes = await cv.save();
    const insert = database.$client.prepare(
      "INSERT INTO applications VALUES(?,?,?,?,?,?,?,?,?,?,?)",
    );
    const answers = [
      {
        label: "Formación académica",
        answer: ["Técnico electrónico", "Análisis y reparación de líneas."],
      },
    ];
    insert.run(
      "a",
      "123",
      "Técnico de producción",
      "José Núñez",
      "jose@example.invalid",
      "00000000",
      "2026-11-15 14:00:00",
      null,
      null,
      JSON.stringify(answers),
      cvBytes,
    );
    insert.run(
      "b",
      "123",
      "Técnico de producción",
      "Sofía Gómez",
      "sofia@example.invalid",
      "",
      "2026-11-16 14:00:00",
      null,
      "2026-11-17 14:00:00",
      JSON.stringify([
        {
          label: "Currículum y experiencia",
          answer:
            "Especialista con experiencia. ".repeat(250) +
            "\n" +
            "X".repeat(700) +
            "\nÚltima línea: <b>texto literal</b>",
        },
      ]),
      Buffer.from("%PDF-archivo incompleto"),
    );
    const pdf = await createApplicationPdf(database, "a");
    assert.ok(pdf);
    const single = await PDFDocument.load(pdf);
    assert.equal(single.getTitle(), "Postulación · José Núñez");
    assert.equal(single.getPageCount(), 3);
    assert.deepEqual(
      single
        .getPages()
        .slice(-2)
        .map((p) => p.getSize()),
      [
        { width: 240, height: 320 },
        { width: 320, height: 240 },
      ],
    );
    assert.equal(single.getPages().at(-1)!.getRotation().angle, 90);
    assert.equal(single.getPages()[1].node.has(PDFName.of("AA")), false);

    const invalid = await createApplicationPdf(database, "b");
    assert.ok(invalid);
    const long = await PDFDocument.load(invalid);
    assert.ok(long.getPageCount() > 1);
    assert.deepEqual(
      Array.from(
        database.$client
          .prepare("SELECT cv FROM applications WHERE id='b'")
          .get()!.cv as Uint8Array,
      ),
      Array.from(Buffer.from("%PDF-archivo incompleto")),
    );

    const batch = await createOfferApplicationsPdf(database, "123");
    assert.ok(batch);
    assert.equal(
      (await PDFDocument.load(batch)).getPageCount(),
      1 + single.getPageCount() + long.getPageCount(),
    );
    await t.test(
      "visible text includes accents, complete answers, review history and readable CV content",
      {
        skip: spawnSync("pdftotext", ["-v"]).error
          ? "Poppler unavailable"
          : false,
      },
      () => {
        const extraction = spawnSync("pdftotext", ["-", "-"], {
          input: batch,
          encoding: "utf8",
        });
        assert.equal(extraction.status, 0);
        const text = extraction.stdout.replace(/\s+/g, " ");
        for (const expected of [
          "José Núñez",
          "Formación académica",
          "Técnico electrónico",
          "Análisis y reparación de líneas.",
          "Descartada · 2026-11-17 14:00:00 UTC",
          "Última línea: <b>texto literal</b>",
          "No se pudo incorporar el CV",
          "Curriculum - primera pagina",
          "Segunda pagina",
        ]) {
          assert.ok(text.includes(expected), expected);
        }
        assert.equal(
          (text.match(/Especialista con experiencia\./g) || []).length,
          250,
        );
      },
    );
    const empty = await createOfferApplicationsPdf(database, "empty");
    assert.ok(empty);
    assert.equal((await PDFDocument.load(empty)).getPageCount(), 1);
    assert.equal(await createOfferApplicationsPdf(database, "missing"), null);
    assert.equal(await createApplicationPdf(database, "missing"), null);
    database.$client.exec("DELETE FROM jobs WHERE id='123'");
    assert.ok(await createOfferApplicationsPdf(database, "123"));
    assert.equal(
      database.$client
        .prepare(
          "SELECT COUNT(*) n FROM applications WHERE reviewed_at IS NULL",
        )
        .get()?.n,
      2,
    );
  } finally {
    database.$client.close();
  }
});
