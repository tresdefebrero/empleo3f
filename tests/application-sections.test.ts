import assert from "node:assert/strict";
import test from "node:test";
import { applicationSections } from "../src/services/applications/application-sections";

const defaultLabel = (name: string) => name;

test("comparte los datos de contacto, el CV obligatorio, los controles y el orden de revisión con la vista previa", () => {
  const [contact, questions] = applicationSections([
    {
      label: "Localidad de residencia",
      type: "radio",
      required: true,
      options: ["Caseros", "Santos Lugares"],
    },
    { label: "Correo electrónico", type: "text", required: false },
    { label: "Correo alternativo", type: "email", required: false },
    { label: "Tu CV", type: "file", required: false },
    { label: "Celular", type: "text", required: true },
  ], defaultLabel);
  assert.deepEqual(
    contact.map((f) => [f.name, f.type, f.required]),
    [
      ["email", "email", true],
      ["phone", "tel", true],
      ["name", "text", true],
    ],
  );
  assert.deepEqual(
    questions.map((f) => [f.name, f.type, f.required]),
    [
      ["field_0", "select", true],
      ["field_2", "email", false],
      ["cv", "file", true],
    ],
  );
  assert.equal(questions[0].autocomplete, true);
  assert.deepEqual(questions[0].options, ["Caseros", "Santos Lugares"]);
  assert.deepEqual(
    applicationSections([], defaultLabel)
      .flat()
      .map((f) => [f.name, f.required]),
    [
      ["name", true],
      ["email", true],
      ["phone", false],
      ["cv", true],
    ],
  );
});
