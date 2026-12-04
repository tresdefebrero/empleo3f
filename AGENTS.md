# Empleo 3F

## Trabajo y publicación

- Trabajá en un worktree, preservá los cambios ajenos e integrá el trabajo terminado en `main` con un push normal a `origin`. Reservá las pruebas, el typecheck, el lint, la revisión de código, las comprobaciones visuales, la compilación, las etiquetas y el despliegue para un pedido explícito de `release`. [Versiones y publicación](docs/versiones.md)
- Mantené en el repo documentación de referencia y operación. Los informes de auditoría, registros de sesión, datos privados, copias, dependencias y salidas de compilación quedan fuera de Git. Conservá `.data/` y `.env.local` del entorno local. Usá datos ficticios en ejemplos.

## Rutas, idioma e interfaz

- Usá App Router con TypeScript, Tailwind y next-intl. El portal vive en `src/app/[locale]/(public)/`, el panel en `src/app/[locale]/admin/` y las entradas HTTP en `src/app/api/`. Conservá `es` como único idioma y `localePrefix: "as-needed"` para omitir `/es` de las URLs públicas. Usá la navegación de `src/i18n/navigation.ts`. Preservá las URLs, los parámetros y las anclas, incluidas `/#ofertas` y `/#suscripcion`.
- Usá el [kit de interfaz](docs/desarrollo/componentes-ui.md) para controles, tipografía, tarjetas, tablas, pestañas, formularios y avisos. Mantené el kit reutilizable. Definí variantes en el componente, evitá archivos `*.styles.ts` auxiliares y usá `className` para ajustes de layout e impresión. Conservá la semántica, la navegación con teclado y la preferencia de movimiento reducido. Agrupá los SVG y el movimiento compartido en `src/assets/`.
- Resolvé los textos visibles con next-intl desde `src/messages/`, incluidos metadatos, errores, guías, correo y textos generados. Compartí la clave de título entre encabezado y SEO cuando corresponda. Al cambiar un procedimiento del panel, actualizá `adminKnowledge` y preservá su slug en `src/constants/admin/knowledge.ts`.

## Dónde vive cada responsabilidad

| Carpeta en `src/` | Responsabilidad |
| --- | --- |
| `app/` | Páginas, layouts, manejadores HTTP y piezas exclusivas de una ruta. |
| `components/ui/` · `components/<módulo>/` | Primitivas transversales y componentes del módulo usados por varias rutas. Cada componente define sus variantes. |
| `actions/<módulo>/` | Server Actions con nombre por operación. Los archivos con `"use server"` exportan funciones asíncronas. La acción autoriza, valida, invoca el servicio y coordina redirects o invalidación. |
| `services/<módulo>/` | Reglas de negocio, consultas y escrituras por entidad, e integraciones como Better Auth, Gemini, MCP y correo. Los clientes HTTP del módulo viven en `client.ts` o `client/` y reutilizan `lib/api/client.ts`. |
| `lib/<módulo>/` · `utils/` | Bibliotecas reutilizables con una responsabilidad clara, como HTTP, SEO o caché. Las utilidades son funciones pequeñas y sin estado, como formatear fechas o normalizar texto. |
| `schemas/<módulo>/` · `types/<módulo>/` | Zod valida datos en ejecución, con un archivo por contrato. TypeScript describe contratos, props y estados en compilación. Inferí el tipo del esquema y usá `import type` al consumirlo. |
| `database/` | Conexión, transacciones y esquema de Drizzle, con un archivo por tabla o vista en `schema/<módulo>/`. |
| `hooks/<módulo>/` · `stores/<módulo>/` · `providers/<módulo>/` | Hooks para coordinación de React. Stores Zustand para estado cliente compartido, con proveedores del alcance necesario y suscripciones por selector. |
| `constants/<módulo>/` · `data/<módulo>/` | Identificadores, límites y opciones estables en constantes. Registros estáticos y su procedencia en datos. Evitá archivos `*.content.ts` junto a las rutas. |

Conservá los borradores y el estado de un control en el componente y los filtros navegables en la URL. Organizá los módulos por dominio y creá carpetas cuando tengan contenido propio. [Arquitectura](docs/desarrollo/arquitectura.md)

## Persistencia, contratos y acceso

- Validá solicitudes y respuestas en sus límites. Mantené los módulos que consume el navegador libres de dependencias de servidor. Comprobá el rol de Better Auth en las operaciones administrativas y el permiso vigente en las herramientas privadas de MCP. Las credenciales anteriores conservan Lectura.
- Usá Drizzle para leer y escribir y SQL parametrizado para sintaxis específica de SQLite. Usá las primitivas de SQLite para conexión, configuración y registros propios de esa conexión. Registrá migraciones y snapshots en `drizzle/` con `npm run db:generate`. Aplicá con `npm run db:migrate` y cargá el catálogo inicial con `npm run db:seed`. [Datos y recuperación](docs/operacion/datos.md)
- Reutilizá `formatSqliteTimestamp` al escribir UTC, `parseStoredTimestamp` al leer instantes y `DateTime` al mostrarlos. Mantené fechas sin hora en `utils/date/` y plazos de negocio en su módulo. Ubicá las plantillas traducidas en `src/services/mail/templates/`.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
