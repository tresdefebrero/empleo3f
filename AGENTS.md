# Empleo 3F

## Trabajo y publicación

- Trabajá en el worktree de la tarea y preservá los cambios ajenos. Empezá por la ruta o el símbolo solicitado y seguí sus importaciones relevantes. Aplicá el mismo alcance a los subagentes. Excluí dependencias, compilados, cachés, datos privados y otros worktrees. Consultá el [índice de documentación](docs/README.md).
- Al terminar cada tarea, integrá sus cambios en `main` y subí la rama a `origin` con un push normal. Reservá pruebas, typecheck, lint, build, revisiones de código, comprobaciones visuales, etiquetas, publicación y despliegue para un pedido explícito de `release`. La integración habitual corresponde al código fuente.

## Rutas y navegación

- Usá Next.js App Router, TypeScript, Tailwind y next-intl. Ubicá el portal público en `src/app/[locale]/(public)/`, el panel en `src/app/[locale]/admin/` y las entradas HTTP en `src/app/api/`. Mantené junto a cada ruta la UI exclusiva de su recorrido. Al cambiar un procedimiento del panel, actualizá la guía en `adminKnowledge` y su ruta estable en `src/constants/admin/knowledge.ts`.
- Conservá `es` como único idioma y predeterminado. `localePrefix: "as-needed"` mantiene `/es` fuera de las URLs canónicas. Usá `src/i18n/navigation.ts` para enlaces y navegación internos. Preservá las rutas de detalle, los parámetros y los fragmentos existentes. Ofertas y Alertas viven en la portada, en `/#ofertas` y `/#suscripcion`. Las antiguas rutas índice redirigen a esas secciones.

## Componentes y recursos

- Poné los controles genéricos en `src/components/ui/` y agrupá las secciones compartidas en `src/components/<funcionalidad>/`. Definí las variantes y los estilos propios dentro del componente que los usa. Extraé componentes cuando haya un patrón reutilizable. Evitá archivos `*.styles.ts` y reservá `className` en los consumidores para necesidades puntuales del layout.
- Reutilizá `Heading`, `Paragraph`, `Link`, `Button`, `Form`, `Label`, `Card`, el kit de tablas, `BulkSelection`, `Tabs`, `TabNavigation` y los avisos de `ToastProvider` con `useToast`. Conservá el nivel semántico de los encabezados y elegí una variante de la escala tipográfica compartida. Usá `tone` y `weight` para los matices de color y peso, y `className` para espaciado, ancho y ajustes de impresión. Reservá `custom` para controles con una presentación especializada. Conservá el kit pedido por el cliente para futuros usos.
- Importá los íconos SVG desde `src/assets/icons/`, las ilustraciones desde `src/assets/illustrations/` y las animaciones compartidas desde `src/assets/animations/`. Respetá la preferencia de movimiento reducido. Agrupá los hooks propios en `src/hooks/<módulo>/`. Usá `src/stores/<módulo>/` para estado cliente compartido con Zustand y `src/providers/<módulo>/` para crear y distribuir el store cuando el alcance dependa de una página, un layout o una instancia. Suscribite con selectores. Conservá en la URL los filtros navegables y en el componente el estado efímero de un control.

## Idioma, constantes y datos

- Escribí en español de Argentina. Mantené en `src/messages/` los textos visibles, las guías, la ayuda, los mensajes de formularios, los metadatos, los textos generados para copiar y los asuntos y cuerpos de correo. Resolvelos con next-intl. Reutilizá la misma clave para títulos en SEO, migas y encabezados cuando corresponda.
- Guardá en `src/constants/<módulo>/` los identificadores, límites, rutas, estados y opciones estables. Conservá las URLs y los valores que se envían o se almacenan. Usá `src/data/<módulo>/` para registros estáticos estructurados con sus identificadores y referencias. El catálogo de importación y sus fuentes viven en `src/data/offers/`. Evitá archivos `*.content.ts` junto a los componentes. Para ejemplos, usá datos ficticios.
- Cuando trabajes en un catálogo que tenga `services`, `relatedServiceSlugs`, `serviceDetails`, `serviceFaqs` y `serviceIncidents`, mantené sincronizadas sus referencias por slug. Conservá los cinco servicios destacados como selección editorial del catálogo enlazado más amplio y mantené las URLs existentes.

## Contratos, persistencia y acceso

- Ubicá las Server Actions en `src/actions/<módulo>/`. Nombrá cada archivo por su operación, como `offers/save.ts` o `proposals/confirmation.ts`. Exportá solo funciones asíncronas desde archivos con `"use server"`. La acción autoriza, valida la entrada y delega en un servicio. Los redirects y la invalidación de vistas quedan en la entrada web.
- Mantené en el componente los borradores y el estado de un solo control. Usá la URL para filtros navegables, hooks para coordinar interacciones y las acciones del store para transiciones de estado compartido. La sesión y las escrituras persistentes se resuelven en el servidor.
- Para código exclusivo de una ruta, agrupá sus piezas en la ruta. Para un cliente HTTP de una funcionalidad, usá `src/services/<módulo>/client.ts` o `client/` cuando haya varios flujos y reutilizá `src/lib/api/client.ts`. Los clientes HTTP y los módulos importados por ellos deben poder ejecutarse en el navegador.
- Poné los esquemas Zod en `src/schemas/<módulo>/`, con un archivo por contrato reutilizable y un nombre que indique qué valida. Importalos directamente en rutas, acciones, servicios y clientes. Validá entradas y respuestas en los límites de ejecución e inferí los tipos de TypeScript del esquema cuando describan el mismo contrato.
- Guardá los tipos de dominio, contratos de API, propiedades de componentes y estados en `src/types/<módulo>/`. Usá `import type` e inferí los tipos de los contratos Zod sin duplicar sus campos.
- Reservá `src/lib/<módulo>/` para bibliotecas reutilizables con una responsabilidad clara, como HTTP, SEO o navegación. Poné en `src/utils/` los helpers pequeños y sin estado que compartan varias funcionalidades. Usá `src/services/<módulo>/` para reglas de negocio, consultas y escrituras por entidad, y adaptadores a servicios como Better Auth, Gemini, MCP y correo.
- Usá `src/utils/date/` para conversiones de timestamps, fechas sin hora y formatos de presentación. Reutilizá `formatSqliteTimestamp` para UTC almacenado, `parseStoredTimestamp` al leerlo y `DateTime` para mostrar instantes en la UI. Mantené los plazos, vencimientos y calendarios de negocio en su módulo.
- La infraestructura de persistencia vive en `src/database/`. Ubicá cada tabla o vista de Drizzle en su propio archivo bajo `src/database/schema/<módulo>/`. Usá la conexión y el migrador compartidos desde los servicios. Generá cambios con `npm run db:generate` y guardá las migraciones y los snapshots en `drizzle/`. Aplicá el esquema con `npm run db:migrate` y cargá el catálogo con `npm run db:seed`.
- Conservá los permisos de acceso y las condiciones originales de las ofertas. Usá los constructores de Drizzle para la persistencia y SQL parametrizado a través de Drizzle cuando haga falta sintaxis específica de SQLite. Reservá las primitivas nativas de SQLite para abrir y configurar la conexión, registrar funciones e instalar disparadores temporales de esa conexión.
- Verificá la sesión y el rol de Better Auth antes de acceder a datos administrativos. En MCP exigí una credencial de Administración vigente y comprobá el rol de su titular para las herramientas privadas. Conservá el permiso de Lectura de las credenciales anteriores. Organizá las plantillas de correo en `src/services/mail/templates/` y resolvé sus mensajes con next-intl.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
