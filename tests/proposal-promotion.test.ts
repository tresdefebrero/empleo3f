import assert from "node:assert/strict";
import test from "node:test";
import { drizzle } from "drizzle-orm/node-sqlite";
import { demoOfferIdPrefix, demoProposalIdPrefix } from "@/constants/demo";
import { migrateDatabase } from "@/database/migrate";
import { employmentProposal } from "@/schemas/proposals/employment";
import { auditMutation } from "@/services/audit/admin-audit";
import { getProposalOfferInput } from "@/services/proposals/offer-input";
import { promoteProposal } from "@/services/proposals/promotion";

test("La promoción publica una sola oferta, vincula la propuesta y mantiene privado el contacto", (t) => {
  const database = drizzle(":memory:");
  const client = database.$client;
  t.after(() => client.close());
  migrateDatabase(database);
  const id = demoProposalIdPrefix + "000000000999";
  const proposal = employmentProposal.parse({
    requestId: id,
    type: "empleo",
    title: "Auxiliar DEMO",
    description: "Preparar pedidos.",
    organization: "Empresa ficticia",
    location: "No aplica",
    modality: "Remota",
    screeningQuestions: ["¿Tenés experiencia?"],
    contactName: "Contacto de prueba",
    contactEmail: "contacto@example.test",
    contactPhone: "+54 11 5555-0100",
  });
  client.prepare(
    "INSERT INTO proposals(id, kind, title, payload, review_note) VALUES (?, ?, ?, ?, ?)",
  ).run(id, proposal.type, proposal.title, JSON.stringify(proposal), "Nota privada");
  assert.throws(() => promoteProposal(id, undefined, database), /promotionUnavailable/);

  client.prepare("UPDATE proposals SET status='approved' WHERE id=?").run(id);
  const initial = getProposalOfferInput(proposal)!;
  const { id: offerId } = auditMutation(database, "revisora", "proposal.promote", () =>
    promoteProposal(id, { ...initial, title: "Auxiliar de depósito" }, database),
  );
  assert.ok(offerId.startsWith(demoOfferIdPrefix));
  const offer = client.prepare("SELECT * FROM jobs WHERE id=?").get(offerId)!;
  assert.equal(offer.status, "open");
  assert.equal(offer.publication, "published");
  assert.equal(offer.location, "Remoto");
  assert.equal(offer.title, "Auxiliar de depósito · DEMO");
  assert.match(String(offer.fields), /experiencia/);
  assert.doesNotMatch(JSON.stringify(offer), /contacto@example\.test|5555-0100|Nota privada/);
  assert.equal(client.prepare("SELECT offer_id FROM proposals WHERE id=?").get(id)?.offer_id, offerId);
  assert.equal(client.prepare("SELECT count(*) AS n FROM job_publications").get()?.n, 1);
  assert.equal(client.prepare("SELECT count(*) AS n FROM admin_audit WHERE action='proposal.promote'").get()?.n, 3);
  assert.throws(() => promoteProposal(id, undefined, database), /proposalAlreadyPromoted/);
  assert.equal(client.prepare("SELECT count(*) AS n FROM jobs").get()?.n, 1);
});
