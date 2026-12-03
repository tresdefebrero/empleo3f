import test from "node:test";
import assert from "node:assert/strict";
import { relatedOffers } from "../src/lib/offers/related-offers";
import type { Job } from "../src/lib/offers/job-model";
const job = (
  id: string,
  title: string,
  location: string,
  status: Job["status"] = "open",
): Job => ({
  id,
  title,
  location,
  status,
  description: "",
  fields: [],
  source: "",
});
test("Relaciona ofertas abiertas por sector y localidad antes de completar al azar sin repetir", () => {
  const current = job("self", "Técnico", "  Sáenz   Peña ");
  const sector = job("s", "Mecánico", "Caseros"),
    both = job("b", "Electricista", "saenz peña"),
    place = job("p", "Docente", "SÁENZ PEÑA"),
    other = job("f", "Administrativo", "Caseros"),
    last = job("l", "Chofer", "Caseros");
  const input = [
    other,
    current,
    place,
    sector,
    last,
    both,
    sector,
    job("x", "Técnico", "Sáenz Peña", "closed"),
    job("y", "Técnico", "Sáenz Peña", "unverified"),
  ];
  assert.deepEqual(
    relatedOffers(current, input, () => 0).map((x) => x.id),
    ["b", "s", "p", "f", "l"],
  );
  assert.deepEqual(
    relatedOffers(current, [current, place, place, other]).map((x) => x.id),
    ["p", "f"],
  );
  assert.deepEqual(relatedOffers(current, [current]), []);
  const extra = Array.from({ length: 20 }, (_, i) =>
    job(String(i), "Mozo", "Caseros"),
  );
  const results = relatedOffers(current, extra, () => 0.9);
  assert.equal(results.length, 5);
  assert.equal(new Set(results.map((x) => x.id)).size, 5);
});
