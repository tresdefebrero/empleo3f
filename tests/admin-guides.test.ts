import test from "node:test";
import assert from "node:assert/strict";
import {
  adminGuides,
  adminFaq,
  searchAdminGuides,
  matchesGuideText,
} from "../src/lib/admin/admin-guides";

test("las guías privadas cubren todo el panel y las FAQ enlazan a pasos reales", () => {
  assert.equal(
    new Set(adminGuides.map((g) => g.slug)).size,
    adminGuides.length,
  );
  for (const path of [
    "/admin",
    "/admin/ofertas",
    "/admin/ofertas/nueva",
    "/admin/ofertas/archivo",
    "/admin/postulaciones",
    "/admin/propuestas",
    "/admin/suscripciones",
    "/admin/historial",
    "/admin/perfil",
  ])
    assert(adminGuides.some((g) => g.href === path));
  for (const faq of adminFaq)
    assert(adminGuides.some((g) => g.slug === faq.slug && g.steps.length));
});
test("el buscador local encuentra sesiones, MCP y CV y no inventa instrucciones", () => {
  for (const [q, slug] of [
    ["¿Cómo conecto MCP?", "mcp"],
    ["¿Dónde revoco tokens?", "mcp"],
    ["¿Cómo cierro mi sesión?", "sesiones"],
    ["descargar CV", "revisar-postulacion"],
  ])
    assert.equal(searchAdminGuides(q)[0]?.slug, slug, q);
  assert.equal(searchAdminGuides("el pronóstico del tiempo").length, 0);
  assert(matchesGuideText("revision", "Revisión de una propuesta"));
});
