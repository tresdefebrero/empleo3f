import { test } from "node:test";
import assert from "node:assert/strict";
import { newsletterMessage } from "../src/services/newsletter-message";
import { formatMail } from "../src/services/sendmail";

test("El boletín requiere novedades y la muestra utiliza el mismo HTML y texto sin crear una suscripción", () => {
  const params = {
    to: "persona@example.org",
    frequency: "weekly" as const,
    base: "https://portal.example.org",
    jobs: [{ id: "a b", title: "Diseño <digital>", location: "Caseros" }],
  };
  assert.throws(() =>
    newsletterMessage({ ...params, example: true, jobs: [] }),
  );
  assert.throws(() => newsletterMessage(params));
  const sample = newsletterMessage({ ...params, example: true });
  assert.match(sample.subject, /Ejemplo.*semanal/);
  assert.ok(sample.text.includes("https://portal.example.org/ofertas/a%20b"));
  assert.ok(sample.html?.includes("Diseño &lt;digital&gt;"));
  assert.ok(!sample.html?.includes("/api/suscripciones/baja"));
  const real = newsletterMessage({ ...params, unsubscribeToken: "abc" });
  assert.ok(real.text.includes("/api/suscripciones/baja?token=abc"));
  const mime = formatMail(real, "prueba", "avisos@example.org");
  assert.match(mime, /multipart\/alternative/);
  assert.match(mime, /text\/html/);
  assert.doesNotMatch(mime, /application\/pdf/);
});
