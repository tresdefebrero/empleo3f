# Trabajo en Empleo 3F

- Trabajá en un worktree propio bajo `worktrees/`. Antes de editar, revisá el estado, los worktrees activos y los commits locales. Preservá los cambios ajenos. Las convenciones de ramas y publicación están en [Versiones](docs/versiones.md).
- Buscá dentro de las fuentes, configuraciones, documentos y pruebas pertinentes del checkout activo. Excluí `node_modules/`, `.next/`, `dist/`, `build/`, `out/`, `coverage/`, `worktrees/`, datos privados y archivos generados. Aplicá el mismo alcance al delegar. Los comandos de compilación y pruebas pueden usar sus dependencias y resultados normales. Consultá la documentación oficial de la versión instalada de Next.js para resolver dudas del framework.
- En el sitio público escribí en español de Argentina. Conservá las condiciones originales de las ofertas y verificá que los cambios de visibilidad se respeten en todas las vías de acceso.
- Usá datos sintéticos para pruebas y capturas. Para ensayar postulaciones o correo configurá un `EMPLEO_DATA_DIR` aislado y `MAIL_TRANSPORT=local` en desarrollo. Mantené fuera del repositorio los CV, la base de datos, los archivos de entorno con secretos, los enlaces con tokens y los datos personales.
- Verificá el flujo modificado y ejecutá `npm run typecheck` y `npm test`. Antes de publicar, seguí la comprobación de la guía de versiones.

Al cambiar un recorrido administrativo, actualizá los pasos en `src/lib/admin-guides.ts` junto con su implementación. La base de conocimiento y el MCP comparten esas guías. Para modificar el contrato del MCP, seguí [la guía de integración](docs/mcp.md) y verificá descubrimiento, autenticación y visibilidad de ofertas.

## Mapa de trabajo

| Cambio | Entrada en el repositorio |
| --- | --- |
| Experiencia pública | Rutas en `src/app/[locale]/`, UI compartida en `src/components/`, textos en `src/messages/es.json`. Usá Tailwind y los controles existentes. |
| Panel de administración | Rutas protegidas en `src/app/admin/(panel)/`. Verificá la sesión también en cada acción que lea o modifique información privada. |
| Persistencia y formularios | Esquema e inicialización en `src/lib/db.ts`; validación y modelos en `src/lib/`. Verificá compatibilidad con datos existentes. |
| Asistente y boletines | Servicios en `src/services/`; el worker tiene un proceso separado. Usá transporte local para pruebas y conservá el filtro que evita boletines vacíos. |
| SEO y enlaces compartidos | Política de dominio en `src/lib/seo.ts`, rutas `robots.ts`, `sitemap.ts` y `src/app/social/`. Comprobá tanto el host previo al lanzamiento como el municipal. |

Para modificar un recorrido, cotejá los pasos con la [guía funcional](docs/funcionalidad.md). Para publicar o volver a una revisión consultá [Despliegue](docs/despliegue.md) y [Versiones](docs/versiones.md). Actualizá las guías y el [changelog](CHANGELOG.md) cuando cambie el comportamiento que describen.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
