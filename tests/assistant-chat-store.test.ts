import { createAssistantChatStore } from "../src/stores/assistant/chat";
import assert from "node:assert/strict";
import test from "node:test";

test("cada instancia del asistente conserva su borrador y conversación", () => {
  const page = createAssistantChatStore();
  const bubble = createAssistantChatStore();
  const answer = { text: "Podés buscar ofertas en la portada.", links: [] };

  page.getState().setQuestion("Ofertas");
  assert.equal(page.getState().beginRequest("Ofertas"), true);
  assert.equal(page.getState().beginRequest("Ofertas"), false);
  assert.equal(page.getState().pendingQuestion, "Ofertas");
  assert.equal(bubble.getState().beginRequest("Ayuda"), true);

  page.getState().setQuestion("¿Y los cursos?");
  page.getState().addReply({ question: "Ofertas", answer });
  page.getState().finishRequest();

  assert.equal(page.getState().question, "¿Y los cursos?");
  assert.deepEqual(page.getState().turns, [{ question: "Ofertas", answer }]);
  assert.deepEqual(bubble.getState().turns, []);
  assert.equal(bubble.getState().question, "");
  assert.equal(page.getState().pendingQuestion, "");
  assert.equal(bubble.getState().request, "sending");
});

test("un vencimiento anterior no habilita el compositor durante otra espera", () => {
  const store = createAssistantChatStore();
  store.getState().applyQuota({ handoff: true, retryAfterMs: 8_000 }, 2_000);
  store.getState().applyQuota({ handoff: true, retryAfterMs: 10_000 }, 3_000);
  store.getState().clearExpiredQuota(10_000, 10_001);
  assert.equal(store.getState().cooldownUntil, 13_000);
  store.getState().clearExpiredQuota(13_000, 12_999);
  assert.equal(store.getState().cooldownUntil, 13_000);
  store.getState().clearExpiredQuota(13_000, 13_000);
  assert.equal(store.getState().cooldownUntil, 0);
});
