import { test } from "node:test";
import assert from "node:assert/strict";
import jobs from "../src/data/offers/jobs.json";
import { directoryFacts } from "../src/lib/offers/directory-facts";

function seeded(id: string) {
  const job = jobs.find((j) => j.id === id);
  assert.ok(job);
  return directoryFacts(job);
}
test("Ubicación geográfica verificada, sin inferir domicilio del postulante ni institución convocante", () => {
  assert.equal(seeded("1483").location, "San Martín");
  assert.equal(seeded("1513").location, "");
  assert.equal(seeded("1329").location, "CABA y GBA");
  assert.equal(seeded("1274").location, "");
  assert.equal(seeded("1274").jobType, "Remota");
  assert.deepEqual(
    directoryFacts({
      location: "Sin especificar",
      title: "Operario",
      description:
        "La Municipalidad de Tres de Febrero invita a postularse. Requisito: residir en Caseros. Capacitación de 09:00 HS en Caseros.",
    }),
    { location: "", jobType: "", schedule: "" },
  );
  assert.equal(
    directoryFacts({
      location: "",
      title: "Encargado",
      description: "Lugar de trabajo: San Isidro.",
    }).location,
    "San Isidro",
  );
});
test("Horarios del aviso conservan sábados, turnos alternativos, descansos y modificación condicional", () => {
  assert.match(seeded("1444").schedule, /sábados de 7:30 a 11:30/);
  assert.match(seeded("1498").schedule, /21:00 a 03:30/);
  assert.match(seeded("1416").schedule, /Un franco semanal/);
  assert.match(
    seeded("1433").schedule,
    /posibilidad de jornada reducida, según lo acordado/,
  );
  assert.equal(seeded("1492").schedule, "");
  assert.equal(seeded("1491").schedule, "Tiempo completo");
  assert.equal(seeded("1508").schedule, "Lunes a Viernes de 9:00 a 16:00 h");
});
test("Prioriza contratación expresa, conserva salvedades y utiliza modalidad explícita en su ausencia", () => {
  assert.equal(seeded("1513").jobType, "Por tiempo indeterminado");
  assert.equal(seeded("1506").jobType, "Permanente, sujeto a desempeño");
  assert.match(seeded("1504").jobType, /posibilidad de continuidad/);
  assert.equal(seeded("1509").jobType, "Híbrida");
  assert.equal(seeded("1423").jobType, "Presencial");
  assert.equal(seeded("1507").jobType, "");
  assert.deepEqual(seeded("1410"), { location: "", schedule: "", jobType: "" });
  assert.deepEqual(
    directoryFacts({
      title: "Recepción (part-time)",
      location: "Ramos Mejía",
      description: "Modalidad: Presencial.\nContratación: Plazo fijo.",
    }),
    {
      location: "Ramos Mejía",
      schedule: "Tiempo parcial",
      jobType: "Plazo fijo",
    },
  );
});
