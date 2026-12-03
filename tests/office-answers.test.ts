import { test } from "node:test";
import assert from "node:assert/strict";
import { officeAnswer } from "../src/services/assistant/office-answers";
import { suggestions } from "@/constants/assistant/questions";
import { whatsapp } from "@/constants/office";

test("Cada sugerencia municipal ofrece un resultado con datos sin duplicar", () => {
  for (const q of suggestions.slice(3)) {
    const a = officeAnswer(q);
    assert.ok(a, q);
    for (const copy of a.copies || []) {
      assert.ok(!a.text.includes(copy.value));
      assert.ok(!a.links.some((l) => l.detail === copy.value));
    }
  }
});
test("La consulta breve en inglés y la consulta presencial en español cubren la visita y ambas vías en línea", () => {
  for (const q of [
    "where can i go and check",
    "¿Dónde me puedo acercar a la oficina?",
    "¿En qué horario atiende la Oficina de Empleo?",
  ]) {
    const a = officeAnswer(q);
    assert.ok(a, q);
    assert.match(a.text, /9:30/);
    assert.match(a.text, q.startsWith("where") ? /1:30 p\.m\./ : /13:30/);
    assert.ok(
      a.copies?.some(
        (c) =>
          /Alberdi 4840/.test(c.value) &&
          /tercer piso|third floor/.test(c.value),
      ),
    );
    assert.ok(
      a.links.some((x) =>
        x.href.startsWith("https://www.google.com/maps/dir/"),
      ),
    );
    assert.ok(a.links.some((x) => x.href === "/#ofertas"));
    assert.ok(a.links.some((x) => x.href === "https://linktr.ee/empleo3f"));
  }
});
test("Distingue Recursos Humanos, orientación, capacitación, domicilio y selección", () => {
  for (const q of [
    "Quiero trabajar en la Municipalidad",
    "busquedas internas de la municipalidad",
    "How do I apply for municipal government jobs?",
  ]) {
    const a = officeAnswer(q);
    assert.ok(
      a?.links.some((x) => x.href === "mailto:empleorrhh3f@gmail.com"),
      q,
    );
    assert.match(a!.text, /asunto|subject/);
  }
  for (const q of [
    "¿Ofrecen capacitación?",
    "Qué cursos hay",
    "No encuentro una oferta para mi perfil",
    "No jobs match my skills",
    "Do you have training courses?",
  ]) {
    assert.ok(
      officeAnswer(q)?.links.some((x) => x.href === whatsapp),
      q,
    );
  }
  assert.match(
    officeAnswer("¿Quién me contacta después de postularme?")!.text,
    /empresa.*contacta/,
  );
  assert.match(
    officeAnswer("Who makes the hiring decision?")!.text,
    /employer decides/,
  );
  assert.match(
    officeAnswer("Do I have to live in Tres de Febrero?")!.text,
    /Residents.*priority/,
  );
  assert.ok(
    officeAnswer("What is the employment office email address?")?.links.some(
      (x) => x.href === "mailto:oficinadeempleo@tresdefebrero.gob.ar",
    ),
  );
});
test("Las consultas de cargos concretos y la oferta de talleres permanecen disponibles para otros resolutores", () => {
  for (const q of [
    "¿Cuál es el horario del puesto 1513?",
    "Where is the mechanic job located?",
    "Where do I go for my interview?",
    "¿La oferta requiere capacitación?",
    "Quiero ofrecer un taller de software",
    "I would like to teach a workshop",
    "¿Cómo activo las alertas?",
  ])
    assert.equal(officeAnswer(q), undefined, q);
});
