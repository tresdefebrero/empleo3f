import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  offerIdFromSegment,
  publicApplicationPath,
  publicOfferPath,
  publicOfferSegment,
} from "../src/lib/offers/public-paths";
import { inclusionStatements } from "@/constants/offers";
import {
  readOfferParts,
  writeOfferParts,
  validateOfferDetails,
} from "../src/services/offers/editor-details";
import { listingCopy } from "../src/app/[locale]/(public)/ofertas/[id]/listing-copy";

test("las rutas públicas incluyen el puesto y conservan el identificador original", () => {
  const offer = { id: "1511", title: "Técnico/a de Mantenimiento" };
  assert.equal(publicOfferPath(offer), "/ofertas/tecnico-de-mantenimiento-1511");
  assert.equal(publicApplicationPath(offer), "/ofertas/tecnico-de-mantenimiento-1511/postular");
  assert.equal(offerIdFromSegment(publicOfferSegment(offer)), offer.id);
  assert.equal(offerIdFromSegment(offer.id), offer.id);
  assert.equal(offerIdFromSegment("nombre-anterior-1511"), offer.id);

  const uuid = "00112233-4455-6677-8899-012345678901";
  assert.equal(offerIdFromSegment(uuid), uuid);
  for (const id of [uuid, "demo-local-oferta-0001", "marca local/2"]) {
    const previous = { id, title: "Atención al cliente" };
    const url = publicOfferPath(previous);
    assert.equal(offerIdFromSegment(decodeURIComponent(url.slice("/ofertas/".length))), id);
  }
});

test("el catálogo existente conserva cada descripción original al abrir y guardar", () => {
  const jobs: { description: string }[] = JSON.parse(
    readFileSync(new URL("../src/data/offers/jobs.json", import.meta.url), "utf8"),
  );
  assert(jobs.length > 0);
  for (const { description } of jobs)
    assert.equal(
      writeOfferParts(description, readOfferParts(description)),
      description,
    );
});
test("editar la jornada conserva requisitos, texto sin clasificar y saltos de línea originales", () => {
  const original =
    "Introducción.\r\n\r\nCondiciones de la búsqueda:\r\n• Estudios: Secundario.\r\n• Jornada laboral: Noche\r\n• Modalidad: Presencial.\r\n\r\nPrincipales tareas:\r\n• Preparar pedidos.\r\n\r\nNota adicional de la oficina.";
  const parts = readOfferParts(original);
  assert.equal(parts.schedule, "Noche");
  assert.equal(parts.modality, "Presencial.");
  assert.match(parts.duties, /Preparar pedidos/);
  const result = writeOfferParts(original, {
    ...parts,
    schedule: "Lunes a viernes de 8 a 17",
  });
  assert.equal(
    result,
    original.replace(
      "• Jornada laboral: Noche",
      "Jornada laboral: Lunes a viernes de 8 a 17",
    ),
  );
  assert.equal(readOfferParts(result).schedule, "Lunes a viernes de 8 a 17");
});
test("las secciones nuevas conservan párrafos independientes y se leen en la ficha pública", () => {
  const form = new FormData();
  form.set("location", "Otra localidad");
  form.set("otherLocation", "Morón");
  form.set("offer_overview", "Empresa de logística.");
  form.set("offer_duties", "Preparar pedidos.\n\nVerificar despachos.");
  form.set("offer_requirements", "Secundario completo.");
  form.set("offer_skills", "Manejo de planillas.");
  form.set("offer_schedule", "Lunes a viernes.");
  form.set("offer_modality", "Presencial.");
  form.set("offer_conditions", "Contrato por tiempo indeterminado.");
  const result = validateOfferDetails(form);
  assert(!("error" in result));
  assert.equal(result.location, "Morón");
  const parts = readOfferParts(result.description);
  assert.equal(parts.duties, form.get("offer_duties"));
  assert.equal(parts.conditions, form.get("offer_conditions"));
  const publicSections = listingCopy(result.description).sections;
  assert.equal(
    publicSections.filter((section) => section.title === "Tareas del puesto")
      .length,
    1,
  );
  assert.equal(
    publicSections.find((section) => section.title === "Tareas del puesto")
      ?.lines.length,
    2,
  );
  assert(
    publicSections.some((section) => section.title === "Habilidades deseadas"),
  );
});
test("el servidor valida localidad, texto combinado y admite descripción sin tareas", () => {
  const form = new FormData();
  form.set("offer_overview", "Se busca personal de atención.");
  for (const invalid of [
    "",
    "Sin especificar",
    "Otra localidad",
    "inventado",
  ]) {
    form.set("location", invalid);
    assert("error" in validateOfferDetails(form));
  }
  form.set("location", "Caseros");
  assert(!("error" in validateOfferDetails(form)));
  form.set("offer_overview", "");
  form.set("offer_schedule", "Lunes a viernes");
  assert("error" in validateOfferDetails(form));
  form.set("offer_duties", "a".repeat(20000));
  assert("error" in validateOfferDetails(form));
  form.set("offer_duties", "Recibir pedidos.");
  form.set("location", "Remoto");
  assert(!("error" in validateOfferDetails(form)));
});

import { hasOfferTerm, toggleOfferTerm } from "../src/services/offers/editor-details";

test("requisitos y habilidades se agregan y quitan preservando detalles propios", () => {
  const original = "• Secundario completo.\nManejo de balanza electrónica";
  assert(hasOfferTerm(original, "Secundario completo"));
  assert.equal(
    toggleOfferTerm(original, "Secundario completo", true),
    original,
  );
  const selected = toggleOfferTerm(original, "Formación técnica", true);
  assert.equal(
    toggleOfferTerm(selected, "Secundario completo", false),
    "Manejo de balanza electrónica\nFormación técnica",
  );
});
test("modalidad, jornada, turnos, contratación y políticas de inclusión se conservan al guardar y reabrir", () => {
  const form = new FormData();
  form.set("location", "Caseros");
  form.set("offer_overview", "Puesto técnico.");
  form.set("offer_modality", "Híbrida\nDos días en planta.");
  form.set("offer_schedule", "Jornada completa");
  form.set("offer_shifts", "Mañana\nNoche\nGuardias acordadas.");
  form.set("offer_contract", "Por tiempo indeterminado");
  form.set("offer_requirements", "Formación técnica\nConocimientos de redes");
  form.set("offer_skills", "Trabajo en equipo");
  form.set(
    "offer_inclusion",
    inclusionStatements.cud + "\n" + inclusionStatements.adjustments,
  );
  const saved = validateOfferDetails(form);
  assert(!("error" in saved));
  const parts = readOfferParts(saved.description);
  for (const key of [
    "schedule",
    "modality",
    "shifts",
    "contract",
    "requirements",
    "skills",
    "inclusion",
  ] as const)
    assert.equal(parts[key], form.get("offer_" + key));
  const visible = listingCopy(saved.description).sections;
  assert(
    visible
      .find((s) => s.title === "Inclusión y accesibilidad")
      ?.lines.some((l) => l.text === inclusionStatements.cud),
  );
  assert(visible.some((s) => s.title === "Tipo de contratación"));
  assert(visible.some((s) => s.title === "Turnos"));
  const withoutOutreach = writeOfferParts(saved.description, {
    ...parts,
    inclusion: toggleOfferTerm(parts.inclusion, inclusionStatements.cud, false),
  });
  assert(!withoutOutreach.includes(inclusionStatements.cud));
  assert(withoutOutreach.includes(inclusionStatements.adjustments));
});
test("editar datos antiguos preserva la contratación libre y los turnos de campos ausentes", () => {
  const original =
    "Descripción del puesto: Asistencia.\n\n• Modalidad: Presencial.\n• Contratación: Período de prueba acordado.\n• Turno: Turno A con francos variables.";
  const parts = readOfferParts(original);
  assert.equal(parts.contract, "Período de prueba acordado.");
  assert.equal(parts.shifts, "Turno A con francos variables.");
  const form = new FormData();
  form.set("location", "Caseros");
  form.set("offer_overview", "Asistencia ampliada.");
  const result = validateOfferDetails(form, {
    id: "42",
    description: original,
    location: "Caseros",
    title: "Ejemplo",
    source: "Empresa",
    status: "open",
    fields: [],
  });
  assert(!("error" in result));
  assert.equal(
    result.description,
    original.replace("Asistencia.", "Asistencia ampliada."),
  );
});
