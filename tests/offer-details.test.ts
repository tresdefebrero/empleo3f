import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  readOfferParts,
  writeOfferParts,
  validateOfferDetails,
} from "../src/lib/offer-details";
import { listingCopy } from "../src/app/[locale]/ofertas/[id]/listing-copy";

test("el catálogo existente conserva cada descripción original al abrir y guardar", () => {
  const jobs: { description: string }[] = JSON.parse(
    readFileSync(new URL("../src/content/jobs.json", import.meta.url), "utf8"),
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
