import { createApplicantsDialogStore } from "@/stores/applications/applicants-dialog";
import { createToastStore } from "@/stores/feedback/toast";
import { createBulkSelectionStore } from "@/stores/tables/bulk-selection";
import { strict as assert } from "node:assert";
import { test } from "node:test";

test("los avisos y los diálogos se aíslan por proveedor", () => {
  const publicToast = createToastStore();
  const adminToast = createToastStore();
  publicToast.getState().notify({ tone: "success", message: "Guardado" });
  assert.equal(adminToast.getState().notices.length, 0);
  publicToast.getState().dismiss(publicToast.getState().notices[0].id);
  assert.equal(publicToast.getState().notices.length, 0);

  const job = { id: "oferta", title: "Operario", archived: false };
  const linked = createApplicantsDialogStore({ job, applicationId: "postulacion" });
  const independent = createApplicantsDialogStore(null);
  assert.equal(linked.getState().target?.applicationId, "postulacion");
  independent.getState().open(job);
  assert.equal(independent.getState().target?.applicationId, undefined);
  linked.getState().close();
  assert.equal(linked.getState().target, null);
  assert.deepEqual(independent.getState().target, { job });
});

test("la selección masiva conserva revisiones y bloquea una confirmación simultánea", () => {
  const store = createBulkSelectionStore<{ id: string; revision: number }>();
  const first = { id: "primera", revision: 1 };
  const second = { id: "segunda", revision: 4 };
  store.getState().toggle(first);
  store.getState().toggleAll([{ ...first, revision: 2 }, second]);
  assert.equal(store.getState().checked.get(first.id)?.revision, 1);

  store.getState().setIntent({ value: "publish", label: "Publicar" });
  assert.equal(store.getState().start(), true);
  assert.equal(store.getState().start(), false);
  store.getState().toggle(first);
  assert.equal(store.getState().checked.size, 2);
  store.getState().finish(false);
  assert.equal(store.getState().checked.size, 2);
  assert.equal(store.getState().intent, null);

  store.getState().setIntent({ value: "publish", label: "Publicar" });
  assert.equal(store.getState().start(), true);
  store.getState().finish(true);
  assert.equal(store.getState().checked.size, 0);
});
