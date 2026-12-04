import assert from "node:assert/strict";
import { test } from "node:test";
import {
  priorFromChat,
  readPrior,
} from "../src/services/assistant/context";

test("context contains only recent questions and exact public offer links", () => {
  const turns = [
    "primera",
    "segunda",
    "mi correo es prueba@example.org",
    "cuarta",
  ].map((question) => ({
    question,
    answer: {
      text: "Texto privado",
      links: [
        { href: "/ofertas/123" },
        { href: "/ofertas/operario-123" },
        { href: "/ofertas/operario-123/postular" },
        { href: "/ofertas/demo-local-oferta-0001" },
        { href: "/ofertas/operario--demo-local-oferta-0001" },
        { href: "/ofertas/tecnico--abc-12" },
        { href: "https://externo.example/ofertas/chofer-456" },
        { href: "/admin/ofertas" },
      ],
    },
  }));
  assert.deepEqual(priorFromChat(turns), [
    {
      question: "segunda",
      offerIds: ["123", "demo-local-oferta-0001", "abc-12"],
    },
    {
      question: "cuarta",
      offerIds: ["123", "demo-local-oferta-0001", "abc-12"],
    },
  ]);
});

test("server rejects oversized or malformed context and discards private and stale references", () => {
  const visible = new Set(["abc-12"]);
  const turn = { question: "la segunda", offerIds: ["abc-12", "archivada"] };
  assert.deepEqual(
    readPrior([turn, { question: "DNI 12.345.678", offerIds: [] }], visible),
    [{ question: "la segunda", offerIds: ["abc-12", ""] }],
  );
  assert.deepEqual(readPrior(undefined, visible), []);
  for (const invalid of [
    null,
    [1],
    Array(4).fill(turn),
    [{ ...turn, answer: "texto" }],
    [{ ...turn, question: "x".repeat(451) }],
    [{ ...turn, offerIds: ["/admin"] }],
    [{ ...turn, offerIds: Array(5).fill("abc-12") }],
  ]) {
    assert.equal(readPrior(invalid, visible), null);
  }
});

test("Un enlace de postulación conserva la ficha y cada oferta retirada conserva su posición", () => {
  const history = priorFromChat([
    {
      question: "¿Cómo me postulo?",
      answer: { links: [{ href: "/ofertas/operario-42/postular" }] },
    },
  ]);
  assert.deepEqual(history[0].offerIds, ["42"]);
  const [turn] = readPrior(
    [{ question: "Ver ofertas", offerIds: ["a", "b", "42"] }],
    new Set(["42"]),
  )!;
  assert.deepEqual(turn.offerIds, ["", "", "42"]);
});
