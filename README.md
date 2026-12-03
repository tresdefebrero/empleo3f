# Empleo 3F

Portal de empleo en español para consultar búsquedas, completar formularios propios y gestionar postulaciones. El catálogo inicial proviene del Linktree de la Oficina de Empleo de Tres de Febrero. Los envíos en esta instalación se guardan en su base local. Las fichas abiertas permiten iniciar una postulación por pasos.

## Desarrollo local

Requiere Node.js 22.16 o superior y npm. Instalá las dependencias con `npm ci`. Configurá el usuario administrativo y una contraseña aleatoria de al menos 16 caracteres en `.env.local` (ver `.env.example`). Ejecutá `npm run dev -- --hostname localhost --port 3413` y abrí http://localhost:3413. Para administrar ingresá a `/admin`. Conservá las credenciales y el directorio de datos fuera de Git.

## Arquitectura

Next.js App Router, TypeScript estricto, Tailwind, next-intl y validación de entradas con Zod. El sitio público usa el español como idioma predeterminado sin prefijo. El panel administrativo verifica la sesión en el servidor. SQLite usa disco persistente mediante `EMPLEO_DATA_DIR` y el catálogo inicial se importa una vez. Reiniciar la aplicación conserva las ediciones, las postulaciones y los CV. Los formularios oficiales, las cuentas de la Municipalidad y sus bases de postulantes son independientes de esta instalación.

## Validación

Ejecutá `npm run typecheck`, `npm test` y `npm run build`. Para revisar la compilación usá `npm run start -- --hostname localhost --port 3413`. Si distribuís la salida standalone, incluí `public`, `.next/static` y `src/content/jobs.json` y ejecutá el proceso desde la raíz de ese paquete. El servicio necesita acceso de escritura a su directorio privado de datos; para una instalación institucional configurá un origen HTTPS, los servicios de correo e IA y copias de seguridad del volumen.

## Identidad visual

La referencia es la [identidad del municipio](https://www.tresdefebrero.gov.ar/) y su [marca institucional](https://www.tresdefebrero.gob.ar/wp-content/uploads/2026/01/Logo_3F_gold_premio.png). El portal utiliza el identificador 3F y los tonos azul y ámbar de la marca. La imagen del taller es una ilustración fotográfica generada para esta propuesta.

## Correo de prueba y asistente

En desarrollo, `MAIL_TRANSPORT=local` guarda los mensajes para probar los enlaces de confirmación y baja. Usá un correo ficticio y ejecutá `npm run mail:preview -- persona@example.org` en la máquina que aloja el portal. En un servicio con Resend, configurá `MAIL_FROM`, `RESEND_API_KEY` y `APP_BASE_URL` y mantené `npm run mail:worker` junto al servidor web. También se puede enviar por el MTA del servidor con `MAIL_TRANSPORT=sendmail` y `MAIL_FROM`. Para activar Gemini usá una clave de Google AI Studio propia del proyecto en `GEMINI_API_KEY`; el catálogo y las preguntas sugeridas también funcionan sin clave.

## Referencias de interfaz

La [Guía de Trámites de Tres de Febrero](https://guia.tresdefebrero.gov.ar/) orienta la grilla del catálogo y la organización de las fichas. Los formularios siguen la referencia visual de Mi3F y utilizan el acceso propio de esta instalación. La [cobertura del relevamiento](docs/source-audit.md) identifica los datos verificados y los campos pendientes. La [guía del asistente y las alertas](docs/asistente-alertas.md) documenta los proveedores y el correo local.

## Documentación del proyecto

| Documento | Cuándo consultarlo |
| --- | --- |
| [Integración MCP](docs/mcp.md) | Conectar un cliente al servidor de lectura, descubrir herramientas y consultar guías actualizadas. |
| [Guía de funcionalidades](docs/funcionalidad.md) | Conocer el recorrido de vecinos, organizaciones y personal municipal, desde la búsqueda hasta la revisión de una propuesta. |
| [Despliegue y operación](docs/despliegue.md) | Preparar el servidor, publicar una revisión, comprobar web y correo, recuperar datos o volver a una versión anterior. |
| [Versiones, ramas y releases](docs/versiones.md) | Elegir la rama para una mejora o corrección, preparar el cambio de versión y etiquetar una entrega. |
| [Historial de cambios](CHANGELOG.md) | Consultar los cambios incorporados en cada versión. |
| [Instrucciones para agentes](AGENTS.md) | Ubicar el código, trabajar con datos de prueba y ejecutar los controles del repositorio. |

### Rastreo y dominio de publicación

En los dominios de demostración, un aviso sobre el contenido de ejemplo y el uso de datos ficticios enlaza al repositorio público. En la instalación previa al lanzamiento, `/robots.txt` responde `Disallow: /`, el sitemap queda vacío y las páginas públicas llevan `noindex`. Los metadatos y las imágenes para compartir siguen disponibles para pruebas directas. Los servicios que respetan el bloqueo pueden omitir la vista previa del enlace. El bloqueo orienta a los rastreadores y el panel sigue protegido por autenticación.

Para habilitar el rastreo institucional, configurá `APP_BASE_URL` con el origen HTTPS definitivo en `tresdefebrero.gob.ar` o un subdominio, reconstruí y reiniciá los servicios. El host que recibe la petición debe coincidir con el origen configurado. Comprobá la respuesta pública de `/robots.txt`, el sitemap y la URL canónica antes de solicitar indexación. Los formularios privados y el panel conservan sus restricciones.
