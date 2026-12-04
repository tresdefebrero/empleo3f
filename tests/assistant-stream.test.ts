import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import { POST } from "@/app/api/asistente/route";
import { assistantStreamType } from "@/constants/assistant/stream";
import { assistantStreamEvent } from "@/schemas/assistant/stream-event";
import { prepareTestDatabase } from "./fixtures/database";

test("El chat envía el estado de preparación antes de esperar al proveedor", async (t) => {
  const directory = mkdtempSync(join(tmpdir(), "empleo-stream-"));
  process.env.EMPLEO_DATA_DIR = directory;
  process.env.GEMINI_API_KEY = "prueba";
  const database = prepareTestDatabase();
  t.after(() => {
    database.$client.close();
    rmSync(directory, { recursive: true, force: true });
  });

  const { promise, resolve } = Promise.withResolvers<Response>();
  t.mock.method(globalThis, "fetch", () => promise);
  const response = await POST(new Request("https://portal.example.test/api/asistente", {
    method: "POST",
    headers: { accept: assistantStreamType, "content-type": "application/json" },
    body: JSON.stringify({ question: "¿Dónde puedo preparar mi currículum?" }),
  }));
  assert.equal(response.status, 200);
  assert.equal(response.headers.get("X-Accel-Buffering"), "no");
  assert.match(response.headers.get("cache-control") ?? "", /no-store/);
  const reader = response.body!.pipeThrough(new TextDecoderStream()).getReader();
  const first = await reader.read();
  assert.deepEqual(JSON.parse(first.value ?? ""), { kind: "working" });

  const text = "La guía de CV tiene ejemplos que podés adaptar al puesto que te interesa.";
  resolve(Response.json({
    candidates: [{
      content: { parts: [{
        text: JSON.stringify({
          conversation: "none",
          supported: true,
          text,
          refs: [{ id: "cv", quote: "La guía de CV ofrece ejemplos" }],
        }),
      }] },
    }],
  }));
  let remainder = "";
  for (;;) {
    const part = await reader.read();
    if (part.done) break;
    remainder += part.value;
  }
  const events = remainder.trim().split("\n")
    .map((line) => assistantStreamEvent.parse(JSON.parse(line)));
  assert.equal(events.flatMap((event) => event.kind === "text" ? [event.delta] : []).join(""), text);
  const last = events.at(-1);
  assert.equal(last?.kind, "reply");
  assert.equal(last.value.answer.links[0]?.href, "/ayuda/cv");
});
