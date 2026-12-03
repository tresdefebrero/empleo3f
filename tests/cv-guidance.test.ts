import test from "node:test";
import assert from "node:assert/strict";
import { apiTranslator } from "../src/i18n/messages";
import { cvPrompt, titleFromQuery } from "../src/lib/cv/cv-guidance";

const t = apiTranslator("cvPrompt");

test("Arma una instrucción útil sin datos e invita a indicar el puesto", () => {
  const result = cvPrompt(t, "crear", " ", "", "", "");
  assert.match(result, /primer borrador/);
  assert.match(result, /Preguntame a qué tipo/);
  assert.doesNotMatch(result, /Puesto que me interesa:|Intereses y hobbies:/);
});
test("Respeta el puesto de origen y las experiencias, estudios e intereses aportados", () => {
  assert.equal(titleFromQuery([" Cajero ", "otro"]), "Cajero");
  assert.equal(titleFromQuery(undefined), "");
  assert.equal(titleFromQuery("x".repeat(200)).length, 180);
  const result = cvPrompt(
    t,
    "adaptar",
    "Cajero",
    "Cobré en la feria",
    "Secundario en curso",
    "Comercio",
  );
  for (const value of [
    "Cajero",
    "Cobré en la feria",
    "Secundario en curso",
    "Comercio",
    "texto de la oferta",
  ])
    assert.ok(result.includes(value));
  assert.doesNotMatch(result, /Preguntame a qué tipo/);
  assert.match(
    cvPrompt(t, "revisar", "Cajero", "", "", ""),
    /tres mejoras prioritarias/,
  );
});

test("Cada objetivo adapta vocabulario, tono y orden al puesto y conserva hobbies opcionales", () => {
  for (const goal of ["crear", "adaptar", "revisar"] as const) {
    const output = cvPrompt(t, goal, "Mecánica", "", "", "Arreglo bicicletas");
    assert.match(
      output,
      /vocabulario, el tono y el orden de las secciones a las tareas del puesto/,
    );
    assert.match(output, /Intereses y hobbies: Arreglo bicicletas/);
  }
});
