import assert from "node:assert/strict";
import test from "node:test";
import { allowsIndexing } from "../src/lib/seo/seo";

test("El rastreo solo se habilita para el dominio municipal HTTPS configurado", () => {
  const municipal = "https://empleo.tresdefebrero.gob.ar";
  assert.equal(allowsIndexing(municipal, "empleo.tresdefebrero.gob.ar"), true);
  for (const url of [
    "https://empleo3f.vacainteligente.com",
    "http://empleo.tresdefebrero.gob.ar",
    "https://empleo.tresdefebrero.gob.ar.example.org",
    "https://falsotresdefebrero.gob.ar",
  ])
    assert.equal(allowsIndexing(url, new URL(url).host), false);
  assert.equal(
    allowsIndexing(municipal, "empleo3f.vacainteligente.com"),
    false,
  );
});
