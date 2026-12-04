# Arquitectura del portal

Empleo 3F combina una aplicación Next.js App Router con un proceso Node.js que atiende las colas de correo. Ambos acceden a la misma base SQLite en disco persistente. El navegador muestra el catálogo, los formularios y el panel. La autorización de una operación y la escritura de los registros ocurren en el servidor. [Guía para levantar el entorno local](guia-local.md)

## Dónde empezar un cambio

| Área | Entrada | Responsabilidad |
| --- | --- | --- |
| Sitio público | [Páginas por idioma](../../src/app/%5Blocale%5D/(public)/) | Ofertas, ficha de puesto, formulario de postulación, alertas, propuestas, asistente y centro de ayuda. La interfaz pública se presenta en español sin prefijo en la URL. |
| Panel | [Páginas administrativas](../../src/app/%5Blocale%5D/admin/) | Inicio de sesión, resumen, gestión y revisión de registros. Las rutas privadas se agrupan bajo `(panel)`. Cuando cambia un procedimiento, actualizá también las [guías de administración](../../src/lib/admin/admin-guides.ts). |
| Interfaz compartida | [Componentes](../../src/components/) y [mensajes](../../src/messages/es.json) | Estructura pública, buscadores, controles, formularios y textos. Las variantes y los estilos viven dentro de los componentes y las secciones que los usan. |
| Constantes y datos estáticos | [Constantes](../../src/constants/) y [datos](../../src/data/) | Identificadores, opciones y registros estructurados por módulo. Los textos visibles se resuelven desde los mensajes de next-intl. |
| Entradas HTTP | [Route Handlers](../../src/app/api/) y [esquemas](../../src/schemas/) | Reciben formularios y consultas, comprueban el acceso y aplican contratos Zod compartidos con los clientes y las acciones de servidor. |
| Mutaciones de formularios | [Server Actions por módulo](../../src/actions/) | Verifican permisos, validan la entrada y llaman al servicio. Los archivos se nombran por operación. |
| Persistencia | [Base de datos](../../src/database/) | Conexión, transacciones y definiciones de Drizzle. Las operaciones de cada entidad consultan estas definiciones desde los servicios. |
| Bibliotecas y utilidades | [Bibliotecas](../../src/lib/) y [utilidades](../../src/utils/) | Bibliotecas de HTTP, caché, navegación y SEO. Utilidades pequeñas para fechas, URLs y texto. |
| Servicios de aplicación | [Servicios](../../src/services/) | Respuestas del asistente, suscripciones, correos e informes PDF. Los scripts de [operación local](../../scripts/) invocan esos servicios fuera del ciclo HTTP. |
| Recursos distribuidos | [Recursos públicos](../../public/) y [catálogo inicial](../../src/data/offers/jobs.json) | Imágenes, ejemplos ficticios de CV y ofertas que se importan al inicializar la base. Los CV recibidos por postulación permanecen en almacenamiento privado. |

## Cómo seguir un flujo

**Guardar una oferta.** El [editor](../../src/app/%5Blocale%5D/admin/(panel)/ofertas/editor.tsx) conserva el borrador y el paso actual. [Guardar](../../src/actions/offers/save.ts) comprueba el acceso y aplica el [esquema del formulario](../../src/schemas/offers/input.ts). El [servicio de escritura](../../src/services/offers/writes.ts) aplica las reglas de publicación y revisión y guarda con Drizzle. La acción actualiza la vista mediante [la caché de ofertas](../../src/lib/cache/revalidate-offers.ts).

**Postularse.** El [hook de postulación](../../src/hooks/applications/useApplicationForm.ts) coordina los pasos, la vista previa y el envío. El [cliente de postulación](../../src/services/applications/client/submission.ts) envía el formulario a la [ruta HTTP](../../src/app/api/ofertas/%5Bid%5D/postular/route.ts). La ruta comprueba la vigencia de la oferta, valida el contenido y llama al [servicio de escritura](../../src/services/applications/writes.ts).

**Seleccionar filas.** El [store de selección](../../src/stores/tables/bulk-selection.ts) modifica la selección visible de cada tabla. Si la persona confirma un cambio, la [acción masiva](../../src/actions/admin/bulk.ts) comprueba su sesión y llama al [servicio](../../src/services/admin/bulk.ts). Next.js ejecuta las Server Actions en el servidor. Una acción de Zustand modifica el estado de la interfaz. Redux usa acciones y reducers para gestionar transiciones de estado y puede coordinar solicitudes mediante middleware. [Server Functions de Next.js](https://nextjs.org/docs/app/api-reference/directives/use-server) · [Alcance de stores en Zustand](https://zustand.docs.pmnd.rs/learn/guides/nextjs) · [Flujo de datos de Redux](https://redux.js.org/tutorials/fundamentals/part-2-concepts-data-flow)

## Fronteras de proceso y datos

**Navegador y servidor web.** Las páginas del catálogo consultan ofertas publicadas. Una persona puede abrir una ficha visible y completar sus pasos en el navegador. Al enviar el formulario, el servidor verifica nuevamente la oferta, el estado de su convocatoria, las respuestas y el archivo recibido. Así, cerrar una convocatoria mientras alguien tiene abierta la ficha surte efecto al enviar. La visibilidad de publicación y la vigencia de la convocatoria son campos independientes. [API de postulación](../../src/app/api/ofertas/%5Bid%5D/postular/route.ts) · [Operaciones de ofertas](../../src/services/offers/)

**Rutas localizadas.** El layout en `src/app/[locale]/` aporta el idioma a los dos recorridos. El grupo `(public)` monta la cabecera, el pie y el asistente del portal. El panel mantiene su propio layout de sesión bajo `admin/(panel)`. El middleware de next-intl conserva `/admin` y `/admin/login` sin el prefijo del idioma predeterminado.

**Panel y recursos privados.** El layout privado y las acciones administrativas verifican la sesión en el servidor. Los archivos y los informes se entregan desde rutas privadas que también comprueban el acceso. El historial reúne las modificaciones efectivas y agrupa las filas afectadas por una misma operación, incluidas las acciones masivas. Para modificar este recorrido, empezá en la acción administrativa y seguí la llamada hasta la transacción que guarda el cambio. [Sesión](../../src/lib/auth/admin-session.ts) · [Historial de cambios](../../src/services/audit/admin-audit.ts) · [Rutas privadas de archivos](../../src/app/api/admin/)

**Fechas y horas.** Usá `formatSqliteTimestamp` para generar el valor UTC de SQLite y `parseStoredTimestamp` para interpretar valores almacenados. El formato visible en Argentina se define en `utils/date/format.ts`. Las fechas de calendario sin hora se validan en `date-only.ts`. Los componentes del panel usan `DateTime` para mostrar un instante con el formato que pide la columna y un atributo `dateTime` ISO. [Timestamps de SQLite](../../src/utils/date/sqlite.ts) · [Formatos](../../src/utils/date/format.ts) · [Componente](../../src/components/ui/DateTime.tsx)

**SQLite y volumen persistente.** La conexión abre `empleo.sqlite` en `EMPLEO_DATA_DIR`, habilita las claves externas y usa WAL. Drizzle ORM usa el driver sincrónico `node:sqlite`. La conexión y el migrador viven en `src/database/`. Cada tabla o vista tiene su propio archivo en `src/database/schema/<módulo>/`. Las consultas y escrituras que usan esas definiciones viven en el servicio de cada entidad. [Conexión](../../src/database/connection.ts) · [Esquemas de ofertas](../../src/database/schema/offers/) · [Servicio de ofertas](../../src/services/offers/)

Cuando cambia una tabla, modificá su definición y ejecutá `npm run db:generate -- --name=nombre_del_cambio`. Drizzle Kit guarda el SQL y el snapshot bajo `drizzle/`. Aplicá las migraciones pendientes con `npm run db:migrate` antes de iniciar la web o el worker. En una instalación nueva, `npm run db:seed` carga el catálogo. Las funciones y los disparadores temporales de SQLite se registran en la conexión que los usa. [Configuración de Drizzle Kit](../../drizzle.config.ts) · [Migraciones](../../drizzle/) · [Copias y recuperación](../operacion/datos.md)

**Colas y correo.** Un recorrido que necesita correo guarda el trabajo pendiente en SQLite. El worker abre esa misma base y procesa confirmaciones, alertas y envíos de fichas mediante el transporte configurado. Puede seguir trabajando después de que termine la petición HTTP. En desarrollo, la entrega local queda en un buzón consultable desde la terminal. En producción, el estado de la cola y la aceptación por el transporte son observaciones distintas. [Entrada del worker](../../scripts/mail-worker.ts) · [Procesamiento de la cola](../../src/services/mail/mail-worker.ts) · [Operación de correo](../asistente-alertas.md)

**Asistente público e integración MCP.** El asistente del portal recibe preguntas por su propia ruta y usa los servicios de conversación y las fuentes del portal. Los clientes externos descubren el contrato MCP en `/api/mcp/docs` y se autentican con un token Bearer emitido desde Perfil. El permiso Lectura habilita el catálogo y las guías. El permiso Administración habilita también las herramientas privadas mientras el dueño de la credencial conserva el rol de administrador. La revocación impide solicitudes posteriores. [Ruta del asistente](../../src/app/api/asistente/route.ts) · [Registro de herramientas MCP](../../src/services/mcp/portal.ts) · [Guía de integración MCP](../mcp.md)

## Qué cambia al publicar

La web y el worker se ejecutan con el código de la revisión desplegada y comparten un directorio de datos externo a esa revisión. En la instalación documentada, nginx sirve el dominio a través de Cloudflare y conecta con Next.js; systemd mantiene los dos procesos. Separar código y datos permite volver a una revisión compatible conservando las postulaciones recibidas. Para un cambio de esquema, revisá la compatibilidad del rollback y la copia previa de SQLite. [Procedimiento de despliegue y rollback](../despliegue.md)


## Autenticación, contratos HTTP y correo

Better Auth administra usuarios, roles y sesiones en SQLite con Drizzle. La cuenta inicial se crea una sola vez desde la configuración administrativa existente. El panel exige el rol `admin` tanto en las páginas como en las acciones y entradas HTTP. Las operaciones de usuarios y roles para integraciones del servidor están en [el servicio de cuentas](../../src/services/auth/accounts.ts). La inscripción pública y las operaciones de administración de cuentas por HTTP quedan deshabilitadas.

Los manejadores HTTP usan `src/lib/api/` para autorizar, limitar el tamaño de entrada, validar JSON y formar respuestas privadas. Los contratos de validación viven en `src/schemas/`, agrupados por dominio y tipo de entrada o salida. Las definiciones que usa el compilador viven en `src/types/`. Para los contratos Zod, inferí los tipos a partir del esquema. Las rutas, las acciones y los componentes importan esos esquemas directamente. Las operaciones públicas sensibles tienen límites compartidos por instalación y límites por IP cuando el proxy acredita su procedencia. El protocolo MCP conserva sus credenciales Bearer. Los enlaces de confirmación conservan sus tokens individuales.

El worker y las rutas comparten los módulos de `src/services/`, agrupados por funcionalidad. `src/lib/` contiene adaptadores reutilizables de autenticación, HTTP, caché y SEO. Los clientes HTTP de cada dominio viven en `services/<módulo>/client.ts` o `services/<módulo>/client/` y comparten el transporte de `lib/api/client.ts`. Las plantillas están en `src/services/mail/templates/` y toman asuntos y textos del catálogo en español, incluido el contenido HTML cuando corresponde.


## Navegación y caché pública

| Recorrido | Política |
| --- | --- |
| Ayuda, guía de CV, asistente y formularios de propuestas | Next.js puede generar el HTML en la compilación. El generador de CV toma en el navegador el puesto opcional de la URL. El asistente y los formularios siguen consultando sus APIs al usarlos. |
| Portada y resultados | La portada lee los filtros de la URL en cada petición. El catálogo público y las ofertas relacionadas reutilizan la misma entrada de caché de datos durante dos horas. Se cachean los campos de las tarjetas, sin duplicar la descripción ni los formularios en el índice. Los filtros no crean entradas de caché adicionales. |
| Ficha de oferta | Lee el estado publicado y la revisión en vivo. El contenido reutiliza una entrada por identificador y revisión durante dos horas, compartida con los metadatos de ese render. |
| Postulación, confirmaciones, panel y APIs de administración | Las comprobaciones de vigencia, revisión, sesión y permisos se hacen en cada solicitud. Los datos de estos flujos quedan fuera de la caché pública. |

Las mutaciones de ofertas del panel y de MCP expiran el catálogo al guardar, publicar, retirar o archivar. El HTML dinámico sigue pasando por Next.js. En el host actual, la caché de datos del servidor queda bajo `.next/cache`, que apunta al directorio persistente escribible por el servicio. Si se agrega otra instancia web, tendrá que coordinar la invalidación con la primera.

El portal y el panel muestran un estado de carga durante la navegación dinámica. Las páginas conservan el contenido localizado en el servidor y el `Proxy` aplica la política de indexación según el dominio. La demostración incluye su aviso en el HTML generado. En una instalación municipal, un dominio alternativo muestra el aviso al cargar JavaScript y recibe `X-Robots-Tag: noindex, nofollow` desde la primera respuesta.
