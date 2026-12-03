import assert from "node:assert/strict";
import { test } from "node:test";
import { cacheQuestion } from "../src/services/assistant/question-cache";

test("explicit complete paraphrases share a key in their language", () => {
  assert.equal(
    cacheQuestion("¿Qué ofertas están abiertas?"),
    cacheQuestion("Cuales son las ofertas abiertas, por favor?"),
  );
  assert.equal(
    cacheQuestion("¿Cómo me postulo a una oferta?"),
    cacheQuestion("Como puedo postularme a una oferta"),
  );
  assert.equal(
    cacheQuestion("Where is the employment office located?"),
    cacheQuestion("Please, what is the address of the employment office?"),
  );
});

test("cache keys preserve constraints, language, negation and conversational references", () => {
  for (const [a, b] of [
    ["¿Qué ofertas están abiertas?", "¿Qué ofertas no están abiertas?"],
    ["¿Qué ofertas están abiertas?", "¿Qué ofertas están abiertas en Caseros?"],
    ["busco trabajo en Santos Lugares", "busco trabajo en Ciudadela"],
    ["turno noche", "turno tarde"],
    ["salario de 700.000", "salario de 70.000"],
    ["desarrollador C", "desarrollador C++"],
    ["operario sin experiencia", "operario con experiencia"],
    [
      "¿Cuál es la dirección de la Oficina de Empleo?",
      "Where is the employment office?",
    ],
    [
      "please, dónde queda la oficina de empleo",
      "dónde queda la oficina de empleo",
    ],
    ["y la primera", "y la tercera"],
    ["sí", "si"],
    ["¿Cómo me postulo a esa oferta?", "¿Cómo me postulo a una oferta?"],
  ])
    assert.notEqual(cacheQuestion(a), cacheQuestion(b));
});
