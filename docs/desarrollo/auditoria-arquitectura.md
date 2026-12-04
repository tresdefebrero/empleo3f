# Auditoría de arquitectura de Empleo 3F

La primera revisión se hizo sobre `v0.16.0`. La segunda comprobó el código después de corregir la separación de persistencia, reglas de negocio, contratos y estado de interfaz. El alcance incluye el portal público, el panel, los manejadores HTTP y MCP, los trabajos de correo y los recorridos de ofertas y postulaciones.

## Convenciones adoptadas

| Carpeta | Responsabilidad | Ejemplo |
| --- | --- | --- |
| `app/` | Entradas de App Router, composición de páginas, manejadores HTTP y piezas exclusivas de una ruta. | `app/[locale]/` y `app/api/`. |
| `actions/<módulo>/` | Server Actions invocadas por formularios y controles. Autorizan, validan y delegan en servicios. | [Guardar oferta](../../src/actions/offers/save.ts) · [Confirmar propuesta](../../src/actions/proposals/confirmation.ts) |
| `database/` | Conexión SQLite, transacciones, instalación y esquema relacional. Cada tabla o vista está en un archivo de `schema/<módulo>/`. Las migraciones y snapshots van en `drizzle/`. | [Conexión](../../src/database/connection.ts) · [Esquemas de ofertas](../../src/database/schema/offers/) |
| `services/<módulo>/` | Operaciones de dominio y adaptadores a infraestructura o sistemas externos. El servicio decide qué leer o escribir y coordina las transacciones necesarias para la operación. | [Ofertas](../../src/services/offers/) · [Better Auth](../../src/services/auth/config.ts) · [Gemini](../../src/services/assistant/gemini-answer.ts) |
| `lib/<módulo>/` | Módulos reutilizables con una responsabilidad definida y una interfaz compartida. | [HTTP](../../src/lib/api/) · [SEO](../../src/lib/seo/) |
| `utils/` | Funciones pequeñas y stateless utilizadas por más de una funcionalidad. | [Utilidades](../../src/utils/) |
| `data/<módulo>/` | Registros estáticos estructurados, incluidos los catálogos de importación y su procedencia. | [Catálogo y fuentes de ofertas](../../src/data/offers/) |
| `schemas/<módulo>/` | Reglas ejecutables de Zod para entradas, respuestas, formularios y datos externos. | [Contratos del asistente](../../src/schemas/assistant/) |
| `types/<módulo>/` | Contratos estáticos y props. Cuando hay un contrato Zod, los tipos se infieren del esquema. | [Contratos de postulaciones](../../src/types/applications/contracts.ts) |
| `stores/`, `providers/`, `hooks/` | Los stores Zustand gestionan estado cliente compartido. El proveedor establece el alcance y los hooks exponen selectores, efectos y adaptadores de React. | [Store](../../src/stores/assistant/chat.ts) · [Proveedor](../../src/providers/assistant/AssistantProvider.tsx) · [Hook](../../src/hooks/assistant/useAssistantChat.ts) |
| `components/ui/` y `components/<módulo>/` | Primitivas de UI transversales y piezas reutilizadas de una funcionalidad. La UI exclusiva puede vivir con su ruta. | [Kit y auditoría de interfaz](componentes-ui.md) |

Next.js deja la organización fuera de sus convenciones de rutas a criterio del proyecto. TypeScript elimina los tipos al compilar y Zod valida valores durante la ejecución. Drizzle admite un archivo por tabla y Zustand documenta cómo inicializar stores por proveedor en Next.js. [Next.js](https://nextjs.org/docs/app/getting-started/project-structure#organizing-your-project) · [TypeScript](https://www.typescriptlang.org/docs/handbook/2/basic-types.html#erased-types) · [Zod](https://zod.dev/basics) · [Drizzle](https://orm.drizzle.team/docs/sql-schema-declaration) · [Zustand](https://zustand.docs.pmnd.rs/learn/guides/nextjs)

## Primera revisión y correcciones

1. Las tablas de Drizzle y la conexión compartían carpeta con las operaciones del dominio. La conexión, el contexto temporal de auditoría y las tablas declarativas pasaron a `database/`. Drizzle Kit conserva el historial SQL y genera desde el nuevo árbol.
2. El código de aplicación mezclaba políticas administrativas, manejo de HTTP, validación y funciones auxiliares. Las operaciones de dominio quedaron en servicios. Los adaptadores HTTP siguen en `lib/api/` y las utilidades reutilizadas de URL, texto, paginación y ordenamiento están en `utils/`. Suscripciones distingue altas y bajas, agenda, selección del boletín y cola de envío. Propuestas distingue recepción y confirmación, correo de confirmación y revisión administrativa.
3. El botón de revisión de postulaciones se importaba entre rutas del panel. El control y su diálogo pasaron a [componentes compartidos](../../src/components/applications/). Sus [hooks](../../src/hooks/applications/) manejan las solicitudes, el estado de descarga y la actualización del registro. El [cliente del servicio](../../src/services/applications/client/review.ts) valida las respuestas.
4. La selección masiva mantiene la revisión de la fila escogida cuando se refrescan los datos. El asistente separa sus instancias de página y burbuja. El diálogo de postulantes vuelve a inicializar su alcance cuando cambia la postulación del enlace directo. Los filtros navegables viven en la URL y los formularios de una sola pantalla conservan el estado local.

## Segunda revisión

Se inventariaron 497 módulos TypeScript y 1.321 imports estáticos de ejecución entre archivos del proyecto. La revisión cubrió declaraciones de tipo, ciclos, consumidores que cruzan capas y llamadores de las migraciones. Un import exclusivamente de tipo sirve al compilador y se excluye del grafo de ejecución. Una acción de servidor explícita de Next.js marca el límite entre cliente y servidor. Se revisaron además las consultas y escrituras compartidas, los encabezados de respuesta HTTP y el alcance de cada proveedor Zustand.

El grafo de imports estáticos de ejecución no encontró ciclos. En la revisión de fronteras cliente-servidor, las rutas hacia SQLite quedaron del lado de las acciones de servidor. Los contratos y props explícitos están en `types/`. Las anotaciones breves de framework o de funciones locales se mantienen en el punto de uso. El kit de componentes conserva primitivas solicitadas aunque su uso se limite a un recorrido. Las verificaciones de la entrega incluyen toda la suite, el typecheck, la compilación, la comparación de esquema con Drizzle Kit y pruebas de los flujos en ejecución.

## Auditoría de utilidades y funciones compartidas

La revisión posterior a `v0.16.1` siguió las llamadas de conversión de fechas, validación de formularios, manejo de URL, caché, correo y MCP. El inventario final abarcó 567 archivos TypeScript en `src/`, `scripts/` y `tests/`, 1.556 imports internos de ejecución y 2.463 imports con nombre.

| Hallazgo | Corrección |
| --- | --- |
| El panel, el boletín y la carga local generaban por separado el timestamp UTC de SQLite. Calendarios, historial y PDF también interpretaban fechas en archivos ajenos a esa responsabilidad. | [Timestamps de SQLite](../../src/utils/date/sqlite.ts), [fechas de calendario](../../src/utils/date/date-only.ts), [formatos visibles](../../src/utils/date/format.ts) y [componente DateTime](../../src/components/ui/DateTime.tsx) tienen puntos de entrada explícitos. Los plazos y frecuencias siguen en sus módulos de negocio. |
| La validación de teléfono de propuestas dependía de las reglas del formulario de postulaciones. | Ambos módulos usan el [esquema de teléfono](../../src/schemas/shared/phone-number.ts); las [reglas de postulación](../../src/services/applications/field-validation.ts) determinan cuándo se aplica un límite de fecha de nacimiento. |
| Las colas de postulaciones, propuestas y alertas calculaban el mismo retardo. Los manejadores públicos repetían el control de origen y cuota. | [Política de reintentos](../../src/services/mail/retry.ts) y [adaptador de solicitudes públicas](../../src/lib/api/public-request.ts). Cada cola conserva su persistencia y cada ruta conserva el cuerpo de respuesta correspondiente. |
| Pantallas y componentes repetían descargas, detección de movimiento reducido, cambios de query y construcción de cabeceras ordenables. | Los adaptadores compartidos viven en [lib/browser](../../src/lib/browser/), [lib/navigation](../../src/lib/navigation/) y el [kit de tablas](../../src/components/ui/SortableTableHeader.tsx). Los hooks de cada módulo administran sus efectos y eventos. |
| El registro MCP vivía en el directorio de rutas y las herramientas administrativas se alojaban en `lib`. | El [registro y sus herramientas](../../src/services/mcp/) viven con el servicio MCP. Las rutas HTTP adaptan el protocolo y publican el contrato. |

La segunda pasada comprobó sintaxis, rutas de importación, símbolos exportados y ciclos estáticos. El análisis de bloques idénticos de dos o más sentencias y al menos 160 caracteres no encontró copias en `src/`. Se conservaron por separado las implementaciones con contratos distintos, como HMAC frente a SHA-256 simple, solicitudes JSON frente a multipart y operaciones de calendario local frente a timestamps UTC.

## Revisión de puntos de entrada y estado

| Alternativa | Qué implica en este proyecto |
| --- | --- |
| Agrupar las Server Actions por dominio en un directorio compartido | Permite ubicar el punto de entrada por operación. Varias pantallas pueden invocar la misma acción. El mismo servicio se reutiliza desde HTTP, MCP y el worker cuando corresponde. |
| Mantener cada acción junto a una ruta | Facilita una operación exclusiva de una página. Los formularios compartidos, como el editor de ofertas, necesitan navegar entre rutas para encontrar sus acciones cuando se adopta este criterio para todo el sistema. |
| Agrupar todo por funcionalidad | Acerca acciones, componentes, hooks y contratos dentro de cada dominio. Implica migrar los directorios existentes y revisar el límite entre servidor y navegador en cada módulo. Conviene aplicar ese cambio cuando una funcionalidad concreta crezca y el costo de seguir el flujo lo justifique. |

La estructura actual agrupa las Server Actions por dominio. Las piezas exclusivas siguen junto a su ruta. Las consultas públicas con persistencia viven en el servicio de ofertas, el orden SQL en `database/` y la invalidación de Next.js en `lib/cache/`. Los clientes HTTP manejan el transporte y decodifican las respuestas. Los hooks conservan las decisiones de interfaz y reutilizan el bloqueo de operaciones pendientes.

El estado de selección de filas, el diálogo de postulantes, el chat, la base de conocimiento y las notificaciones tiene un proveedor con el alcance de su pantalla o layout. Cada flujo que escribe en SQLite conserva su propia entrada de servidor. Para seguir los tres recorridos, consultá la [guía de arquitectura](arquitectura.md#cómo-seguir-un-flujo).

## Revisión de bibliotecas y utilidades

Se siguieron los 40 archivos que había en `lib/` y `utils/` y sus consumidores en el portal, el panel, los servicios y las pruebas. Se priorizaron los límites de solicitudes y las conversiones que podían divergir. Después se reubicaron las funciones que pertenecían a un solo flujo.

| Hallazgo | Resolución |
| --- | --- |
| JSON y multipart contaban por separado los bytes y cerraban sus propios lectores. | [Lectura con límite](../../src/lib/api/request-body.ts) comprueba largo y flujo y libera el lector. Cada formato conserva su decodificación y sus mensajes. |
| El historial y `DateTime` repetían cómo interpretar milisegundos y timestamps de SQLite. | [`parseStoredTimestamp`](../../src/utils/date/sqlite.ts) acepta ambos formatos. Las fechas sin hora conservan sus [utilidades de calendario](../../src/utils/date/date-only.ts). |
| La búsqueda del asistente y la comparación de localidades de ofertas relacionadas repetían el plegado de texto y puntuación. | [`foldWords`](../../src/utils/text/fold.ts) comparte la normalización. Los criterios de cada búsqueda siguen en su módulo. |
| Detalle, correo y PDF de postulaciones componían la misma ruta base. | [Ruta de postulaciones](../../src/services/applications/client/paths.ts) codifica el identificador en un solo lugar. |
| Tres funciones de `lib/` tenían un solo flujo dueño. | El filtro de ayuda vive con su [pantalla](../../src/app/%5Blocale%5D/(public)/ayuda/filter-help.ts). La selección de ofertas relacionadas vive en [ofertas](../../src/services/offers/related-offers.ts) y la identificación del dispositivo en [sesiones](../../src/services/auth/sessions.ts). |

Los adaptadores de navegador, caché y SEO conservan sus puntos de entrada compartidos. Se mantuvieron separadas las utilidades de fecha civil, UTC de SQLite y presentación en hora argentina. La comprobación de esta pasada fue estática. Las verificaciones de ejecución quedan para un release.
