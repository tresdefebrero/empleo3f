# Arquitectura de Empleo 3F

Next.js App Router sirve el portal y el panel. La web y el worker de correo usan la misma base SQLite con Drizzle en `EMPLEO_DATA_DIR`. El navegador ejecuta la interfaz. El servidor autoriza las operaciones, aplica las reglas de negocio y persiste los datos. [Desarrollo local](guia-local.md) · [Operación](../despliegue.md)

## Mapa del código

| Dónde | Qué encontrás |
| --- | --- |
| `app/[locale]/(public)/`, `app/[locale]/admin/`, `app/api/` | Rutas del portal y el panel, manejadores HTTP y sus piezas propias. |
| `components/ui/`, `components/<módulo>/`, `assets/` | Kit común, secciones compartidas por funcionalidad, íconos, ilustraciones y animaciones. |
| `actions/<módulo>/` | Entradas de servidor invocadas por formularios y controles. Autorizan, validan y llaman al servicio antes de redirigir o invalidar vistas. |
| `services/<módulo>/` | Reglas de negocio, persistencia por entidad y adaptadores de integraciones. Los clientes HTTP del dominio también viven acá. |
| `database/`, `drizzle/` | Conexión y transacciones, tablas y vistas por entidad, migraciones versionadas y snapshots de Drizzle Kit. |
| `lib/<módulo>/`, `utils/` | Módulos reutilizables como transporte HTTP, caché y SEO, y funciones pequeñas sin estado para fechas, texto y URLs. |
| `schemas/<módulo>/`, `types/<módulo>/` | Zod comprueba datos reales al entrar o salir de un flujo. TypeScript comprueba contratos en compilación e infiere la forma de los datos del esquema cuando corresponde. |
| `hooks/<módulo>/`, `stores/<módulo>/`, `providers/<módulo>/` | Hooks para interacciones de React. Zustand conserva el estado de interfaz compartido dentro del alcance de la pantalla, el layout o la instancia. |
| `messages/`, `constants/`, `data/` | Textos traducibles, valores estables y registros estáticos con su procedencia. |

El idioma predeterminado y único es `es`. Next-intl omite `/es` en las URLs canónicas. Ofertas y Alertas se abren en `/#ofertas` y `/#suscripcion`. Para adaptar un componente o incorporar una operación, consultá las convenciones del repositorio. [Navegación](../../src/i18n/navigation.ts) · [Kit de interfaz](componentes-ui.md) · [AGENTS.md](../../AGENTS.md)

## Seguir una operación

- **Guardar una oferta.** El editor mantiene el borrador y el paso actual. La Server Action comprueba el acceso y valida con Zod. El servicio comprueba la revisión y aplica las reglas de publicación al guardar. La acción invalida las vistas afectadas. [Editor](../../src/app/%5Blocale%5D/admin/(panel)/ofertas/editor.tsx) · [Acción](../../src/actions/offers/save.ts) · [Servicio](../../src/services/offers/writes.ts)
- **Postularse.** El hook coordina los pasos y la vista previa. El cliente envía el formulario multipart y la ruta comprueba en vivo la convocatoria y la revisión antes de guardar con el servicio. [Hook](../../src/hooks/applications/useApplicationForm.ts) · [Cliente](../../src/services/applications/client/submission.ts) · [Ruta HTTP](../../src/app/api/ofertas/%5Bid%5D/postular/route.ts)
- **Aplicar un cambio en lote.** El store de cada tabla mantiene las filas seleccionadas. La confirmación llama a una Server Action que comprueba el rol y entrega el cambio al servicio. El historial agrupa los registros que efectivamente cambiaron. [Selección](../../src/stores/tables/bulk-selection.ts) · [Acción](../../src/actions/admin/bulk.ts) · [Servicio](../../src/services/admin/bulk.ts)

Si cambia una tabla, editá su definición y generá la migración con `npm run db:generate`. `npm run db:migrate` aplica cambios pendientes. `npm run db:seed` carga la semilla en una base nueva. Usá `DateTime` para mostrar instantes y las utilidades de fecha civil para valores sin hora. [Esquema de Drizzle](../../src/database/schema/) · [Fechas y UTC](../../src/utils/date/) · [Copias y recuperación](../operacion/datos.md)

## Acceso, caché y tareas de fondo

- **Acceso y límites.** Better Auth controla la sesión y el rol del panel. MCP usa credenciales Bearer con alcance Lectura o Administración. El limitador HTTP guarda ventanas en SQLite para compartirlas entre procesos que usan esa base. `api_rate_limit_expiry` es el índice que ayuda a borrar las ventanas vencidas. [Sesión administrativa](../../src/lib/auth/admin-session.ts) · [Límites HTTP](../../src/services/rate-limits/requests.ts) · [MCP](../mcp.md)
- **Caché pública.** Las guías pueden generarse en la compilación. La portada filtra sobre un catálogo compartido durante dos horas. La ficha resuelve el slug o la referencia, comprueba la publicación y la revisión en vivo y reutiliza el contenido por ID y revisión. El catálogo cacheado sólo carga los campos del directorio. Las mutaciones invalidan sus vistas públicas. La ficha tiene un estado de carga con su layout, y las ofertas relacionadas cargan en su propio límite de Suspense. Las comprobaciones de sesión, vigencia y permisos se ejecutan en cada solicitud que las necesita. [Consultas públicas](../../src/services/offers/public-queries.ts) · [Invalidación](../../src/lib/cache/revalidate-offers.ts)
- **Correo.** Los flujos de confirmación, alertas y fichas escriben en colas SQLite. El worker procesa esas colas con el transporte configurado y usa plantillas traducidas. [Worker](../../scripts/mail-worker.ts) · [Plantillas](../../src/services/mail/templates/) · [Operación del correo](../operacion/correo.md)
