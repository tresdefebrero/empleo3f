# Guía funcional de Empleo 3F

Empleo 3F reúne búsquedas laborales de Tres de Febrero, recibe postulaciones y permite proponer empleos, servicios y talleres. Las personas usan el portal público sin crear una cuenta. El equipo administrador trabaja en `/admin` con una sesión propia. Los formularios del portal guardan sus datos en esta instalación de Vaca Inteligente. Las fichas que identifican una convocatoria externa incluyen su fuente para consultarla. [Descripción de la instalación](../README.md) · [Origen y cobertura del catálogo](source-audit.md)

## Buscar trabajo y postularse

1. En la portada o en `/ofertas`, buscá por palabras del puesto o número de referencia. Podés filtrar por localidad y sector, ordenar los resultados, alternar entre tarjetas y lista o explorar las ofertas agrupadas por sector. Las tarjetas resumen ubicación, jornada y tipo de contratación cuando esa información está disponible. [Directorio](../src/components/Directory.tsx) · [Tarjetas de oferta](../src/components/DirectoryJobCard.tsx)
2. Abrí una ficha para revisar las tareas, los requisitos y el estado de la convocatoria. Una oferta publicada puede estar abierta, cerrada o pendiente de verificación. El botón de postulación se habilita en las abiertas. [Ficha pública](../src/app/%5Blocale%5D/ofertas/%5Bid%5D/page.tsx)
3. Elegí **Postularme**, completá los datos de contacto y las preguntas del puesto, adjuntá el CV en PDF de hasta 4 MB y revisá las respuestas antes del envío. Podés volver al paso anterior. La validación comprueba los campos obligatorios y el archivo. Al recibir la solicitud, el portal muestra el puesto y su referencia. Si la oferta cambió mientras completabas el formulario, el servidor vuelve a verificar su estado y revisión. [Formulario por pasos](../src/app/%5Blocale%5D/ofertas/%5Bid%5D/postular/apply-form.tsx) · [Recepción y almacenamiento](../src/lib/application.ts)

## Presentar una propuesta

| Ruta | Qué se presenta | Datos específicos |
| --- | --- | --- |
| `/propuestas/empleo` | Una vacante de una organización | Puesto, empresa, tareas, modalidad y localidad. Al elegir una localidad se puede agregar la dirección. «No aplica (remoto)» borra la dirección. Se pueden seleccionar requisitos, crear preguntas propias e indicar opciones de inclusión y accesibilidad. |
| `/propuestas/habilidad` | Un oficio, servicio o taller | Actividad, destinatarios, modalidad y disponibilidad. El formulario permite precisar jornada, franjas horarias y detalles para coordinar la propuesta. |

En ambos casos, ingresá el nombre de la persona de contacto, su teléfono y un correo que pueda consultar. Después del envío, el portal muestra una referencia y encola un mensaje. Abrí el enlace dentro de las 24 horas y confirmá en la pantalla del portal para que la propuesta pase a revisión. El equipo puede aprobarla o rechazarla y guardar una nota interna. Para incorporar una propuesta aprobada al directorio, el equipo crea y publica la oferta desde el módulo Ofertas. [Formularios públicos](../src/app/%5Blocale%5D/propuestas/%5Btype%5D/proposal-form.tsx) · [Confirmación y revisión](../src/lib/proposals.ts)

Al desplazarte más allá del encabezado, la barra superior conserva el título, el regreso al listado y el botón para postularte si la convocatoria está abierta. Las opciones para compartir están en el encabezado completo. El índice de la ficha indica la sección en lectura. Al final se puede iniciar la postulación y explorar hasta cinco búsquedas abiertas. Se priorizan las del mismo rubro, seguidas de las de la misma localidad. Si quedan lugares, se completan con otras búsquedas disponibles.

## Suscribirse a las alertas

En la portada o en `/alertas`, ingresá el correo y avanzá al segundo paso para elegir los sectores. La selección inicial abarca todos. Al pulsar **Suscribirme**, se encola un enlace de confirmación válido durante 24 horas. Las alertas se activan al confirmar en el portal. Si un correo ya verificado solicita otros sectores, sigue recibiendo el boletín según la selección activa hasta confirmar el cambio. Cada boletín incluye un enlace de baja. [Formulario de suscripción](../src/components/Subscribe.tsx) · [Preferencias y entrega](../src/services/subscriptions.ts)

La frecuencia es común a las suscripciones verificadas. El equipo puede elegir envío diario a las 09:00 o semanal los lunes a las 09:00, hora de Argentina. El boletín agrupa las nuevas publicaciones abiertas que corresponden a los sectores confirmados de cada persona. Si no hay coincidencias, se omite ese envío. [Administración de suscripciones](../src/app/admin/%28panel%29/suscripciones/page.tsx) · [Operación del correo](asistente-alertas.md)

## Obtener orientación

En `/ayuda` podés buscar por palabra clave o elegir Guías, Preguntas frecuentes o Glosario. Cada tarjeta de guía reúne los pasos y el acceso al trámite correspondiente. La guía de CV y su generador están en `/ayuda/cv`. En `/asistente`, o desde la burbuja del portal, se puede escribir una consulta, usar una de las tres sugerencias iniciales o desplegar **Otras preguntas**. La conversación incluye enlaces a fichas y fuentes, y permite copiar datos como la dirección de la oficina. En la burbuja se puede ampliar o reducir el panel. Cuando corresponde continuar con una persona, se ofrecen WhatsApp y correo de la Oficina de Empleo. [Página de ayuda](../src/app/%5Blocale%5D/ayuda/page.tsx) · [Interfaz del asistente](../src/components/Assistant.tsx)

En el paso **Preguntas y CV**, la **Guía para armar tu CV** se abre en otra pestaña. La guía explica cómo escribir y guardar el currículum, incluye ejemplos y permite preparar una instrucción para ChatGPT, Claude o Gemini. El generador toma el título de la oferta y los datos que la persona decida escribir. La generación ocurre en el navegador. La persona elige qué copiar y compartir.

Las consultas frecuentes sobre la oficina tienen respuestas preparadas. Las preguntas sobre empleo pueden usar el catálogo local y, si está configurado, Gemini con extractos de fichas públicas. Los enlaces de los resultados se construyen a partir de las fuentes del portal. [Respuestas sobre la oficina](../src/services/office-answers.ts) · [Resolución de consultas](../src/services/assistant.ts) · [Configuración y tratamiento de consultas](asistente-alertas.md)

## Trabajar en el panel administrativo

| Módulo | Operación |
| --- | --- |
| **Resumen** | Consultar totales, postulaciones nuevas, propuestas por revisar y ofertas por verificar. Los indicadores incluyen postulaciones por día y ofertas que concentran más postulaciones. [Panel](../src/app/admin/%28panel%29/page.tsx) |
| **Ofertas** | Crear un borrador o publicar directamente. Editar la ficha y sus preguntas, retirar una publicación, archivar o restaurar como borrador. El archivo conserva las postulaciones. La eliminación definitiva tiene una confirmación separada. Si otra persona modificó la oferta, hay que recargarla antes de guardar. [Gestión de ofertas](../src/app/admin/%28panel%29/ofertas/jobs-table.tsx) · [Acciones de publicación](../src/app/admin/actions.ts) |
| **Postulaciones** | Buscar y filtrar los registros, revisar respuestas y acceder al CV privado. Desde la fila de una oferta, su contador abre una tabla paginada con las personas que se postularon, sus datos de contacto y la fecha. Allí se puede descartar una postulación, restaurarla y copiar un enlace que requiere acceso administrativo. [Listado general](../src/app/admin/%28panel%29/postulaciones/page.tsx) · [Ventana por oferta](../src/app/admin/%28panel%29/ofertas/applicants-dialog.tsx) |
| **Propuestas** | Abrir las propuestas confirmadas, consultar los datos enviados y registrar una decisión con una nota interna opcional. El listado permite consultar pendientes, aprobadas o rechazadas. [Cola de revisión](../src/app/admin/%28panel%29/propuestas/page.tsx) |
| **Suscripciones** | Buscar por correo, filtrar por estado y distinguir los sectores activos de los que esperan confirmación. «Todos los sectores» representa una suscripción sin filtro y «Sin activar» indica que la dirección todavía espera verificación. Desde el mismo módulo se cambia la frecuencia global. [Gestión de suscripciones](../src/app/admin/%28panel%29/suscripciones/page.tsx) |

En **Postulaciones**, **Revisar** y **Detalles** abren la misma ficha. Podés consultar las respuestas destacadas, ampliar las restantes y descargar el CV. Para marcar la postulación como revisada, primero tenés que descargar el archivo desde la misma sesión administrativa. La cruz junto al estado revisado permite anular la revisión. Los cambios de estado se guardan en el historial.

### Ordenar y trabajar con varias filas

Pulsá el encabezado de una columna ordenable para cambiar el orden. En **Ofertas**, elegí **Postulaciones** para comparar el número de postulantes de cada puesto. En **Ofertas** y **Propuestas**, las casillas de la izquierda permiten seleccionar filas. La casilla del encabezado abarca todos los resultados del filtro actual, incluidas las demás páginas. Al cambiar el filtro se inicia una selección nueva.

El contador sobre la tabla indica a cuántos registros se aplicará la acción. En ofertas activas podés publicar, retirar la publicación, cambiar el estado de la convocatoria o archivar. Desde el archivo se puede restaurar como borrador. En propuestas pendientes podés aprobar o rechazar la selección. Elegí la acción y revisá el total antes de confirmar. El resultado indica cuántos registros cambiaron.

### Crear una oferta

1. En **Ofertas**, elegí **Crear oferta**. Las migas de pan y el botón **Volver a ofertas** llevan al listado.
2. En **Ficha del puesto**, completá los datos de la organización, buscá la localidad y detallá las tareas y elegí los requisitos y las condiciones de la búsqueda. Si corresponde, indicá difusión a personas con CUD o disponibilidad de ajustes en el proceso de selección.
3. Elegí **Continuar al formulario**. Agregá solo las preguntas que correspondan al puesto. Podés usar una sugerencia o crear una pregunta y definir el tipo de respuesta, sus opciones y si es obligatoria.
4. En **Vista previa para postulantes**, revisá los campos de contacto, las preguntas, el CV y el resumen final. Podés volver a la ficha antes de guardar el borrador o publicar la oferta.

**Para compartir una postulación**, abrí el contador en la fila de la oferta y elegí la persona. Los íconos muestran su acción al pasar el puntero o enfocarlos con el teclado. **Copiar enlace** genera un acceso administrativo que, después del ingreso, lleva a la oferta y a la página correspondiente del listado. **Descargar PDF** prepara la ficha individual y el CV asociado. **Descargar todas en PDF** genera el documento agrupado por oferta. **Enviar por correo** abre un campo de destinatario. Al pulsar **Enviar correo**, el portal encola la ficha y el CV para esa dirección y muestra el estado del envío. [Acciones por postulante](../src/app/admin/%28panel%29/ofertas/applicant-row.tsx) · [Generación de PDFs](../src/services/application-pdf.ts) · [Cola de envío individual](../src/services/application-email.ts)

## Compartir fichas públicas y encontrarlas en buscadores

Cada ficha pública ofrece WhatsApp, correo electrónico, impresión, descarga del texto e imagen vertical para historias de Instagram. Las vistas previas de las secciones y de las ofertas publicadas se generan en PNG de 1200 × 630 píxeles. La versión de historia usa 1080 × 1920. Como ejemplo, para una oferta con referencia `1271`, la imagen está en `/social/ofertas/1271.png` y la descarga vertical en `/social/ofertas/1271.png?formato=historia`. Para borradores y ofertas archivadas, el generador responde con HTTP 404. [Herramientas de la ficha](../src/app/%5Blocale%5D/ofertas/%5Bid%5D/listing-tools.tsx) · [Generador de imágenes](../src/app/social/%5B...slug%5D/social-card.tsx)

Las páginas públicas declaran URL canónica, título, descripción y metadatos de Open Graph y de tarjeta social. Las migas de pan orientan la navegación y describen la jerarquía con datos estructurados. En el dominio previo al lanzamiento, el sitemap está vacío y robots.txt bloquea todo el rastreo. En el dominio municipal HTTPS configurado, el sitemap incluye las secciones públicas y las ofertas abiertas y publicadas. El panel, la API y las rutas de postulación y confirmación mantienen sus restricciones. La protección de los datos privados se aplica en el servidor mediante la sesión administrativa. [Metadatos](../src/lib/seo.ts) · [Migas de pan](../src/components/PublicBreadcrumbs.tsx) · [Sitemap](../src/app/sitemap.ts) · [Reglas de rastreo](../src/app/robots.ts) · [Sesión administrativa](../src/lib/admin-session.ts)

## Operación de la instalación

El catálogo inicial, las ofertas editadas, los CV, las propuestas, las preferencias y las colas se almacenan en SQLite. El proceso web y el trabajador de correo necesitan el mismo volumen persistente. El trabajador procesa confirmaciones, boletines y envíos de postulaciones. La interfaz distingue un mensaje en cola de una entrega completada. Para un diagnóstico de correo, verificá la configuración de transporte y la ejecución del trabajador. [Instalación y comandos](../README.md) · [Trabajador de correo](../src/services/mail-worker.ts) · [Configuración de entrega y pruebas](asistente-alertas.md)

## Historial de cambios administrativos

En Administración → Historial se puede buscar por cuenta o identificador de registro, filtrar por acción y abrir el detalle de cada operación. Los cambios masivos aparecen juntos. Las filas modificadas incluyen las derivadas de la operación, como el alta de un evento de publicación. El historial registra únicamente operaciones que cambian datos. Iniciar sesión, navegar, buscar, consultar fichas o descargar archivos queda fuera del historial. Este criterio también se aplica al consultar registros de versiones anteriores.

La comparación resalta los campos modificados y permite desplegar todos los valores registrados. El historial conserva los cambios registrados desde la instalación de la versión 0.5.0. Cada evento identifica la cuenta administrativa utilizada. Si varias personas comparten una credencial, figuran con el mismo usuario. Se excluyen contraseñas, tokens, CV, datos de contacto de postulantes y respuestas privadas. La base SQLite y sus copias de seguridad contienen el historial.

## Mi perfil e integraciones

En la parte inferior del menú, seleccioná tu nombre y **Mi perfil**. Consultá las sesiones abiertas, el último ingreso y los datos de conexión disponibles. Las fechas se muestran en horario de Buenos Aires. Las sesiones del navegador y las credenciales de clientes MCP se administran por separado.

En **Integraciones MCP**, asignale un nombre a cada cliente y elegí **Crear credencial**. Copiá el token cuando aparece y guardalo en la configuración privada del cliente. La tabla muestra creación, vencimiento y último uso. Para rotarlo, creá uno nuevo, probá la conexión y revocá el anterior. Una revocación impide la siguiente consulta. La documentación de conexión y descubrimiento está en la [guía MCP](mcp.md).

## Base de conocimiento

Entrá en **Base de conocimiento** desde el menú del panel. Buscá por tarea o módulo y abrí la guía correspondiente. La ayuda del panel toma los pasos de la misma biblioteca que consulta el MCP. Podés volver a ella desde otra pantalla con el botón flotante de ayuda.

## Guía práctica para armar un CV

En Ayuda → Cómo armar tu CV, los cuatro modelos descargables muestran cómo ordenar la experiencia para distintos puestos. Debajo, el generador de dos pasos ofrece ideas para completar cada campo. Al terminar, la persona puede copiar la instrucción, abrir el asistente que prefiera en otra pestaña o volver a editar sus respuestas. Si llegó desde una oferta, el puesto ya figura en el generador.
