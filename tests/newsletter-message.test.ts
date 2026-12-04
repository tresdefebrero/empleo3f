import { test } from "node:test";
import assert from "node:assert/strict";
import { newsletterMessage } from "../src/services/mail/templates/newsletter-message";
import { formatMail } from "../src/services/mail/sendmail";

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
  assert.ok(
    sample.text.includes(
      "https://portal.example.org/ofertas/diseno-digital--a%20b",
    ),
  );
  assert.ok(sample.html?.includes("Diseño &lt;digital&gt;"));
  assert.ok(sample.html?.includes("/alertas/baja?ejemplo=1"));
  assert.ok(!sample.html?.includes("token="));
  const real = newsletterMessage({ ...params, unsubscribeToken: "abc" });
  assert.ok(real.text.includes("/alertas/baja?token=abc"));
  assert.ok(
    real.html?.includes("https://portal.example.org/marca-municipal.png"),
  );
  assert.match(real.html!, /Juan Bautista Alberdi 4840/);
  for (const network of ["Instagram", "Facebook", "X", "YouTube", "LinkedIn"])
    assert.ok(real.html?.includes(">" + network + "</a>"));
  const mime = formatMail(real, "prueba", "avisos@example.org");
  assert.match(mime, /multipart\/alternative/);
  assert.match(mime, /text\/html/);
  assert.doesNotMatch(mime, /application\/pdf/);
});
