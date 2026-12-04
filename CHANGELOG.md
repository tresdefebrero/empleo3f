# Historial de cambios

## 0.19.0 · 2026-12-04

- Las cuentas verificadas con permiso de lectura acceden al panel y sus secciones con un aviso permanente. Pueden consultar ofertas publicadas e indicadores. Los datos personales y las operaciones de gestión requieren permisos administrativos.
- Los códigos de acceso, confirmaciones, boletines e informes comparten la identidad municipal y los datos de contacto de la Oficina de Empleo en HTML y texto.

## 0.18.1 · 2026-12-04

- Los formularios de propuestas, Mi Primer Empleo y postulaciones agrupan los campos breves en dos columnas cuando hay espacio. Las descripciones extensas y los adjuntos conservan el ancho completo.
- El editor de ofertas, los filtros administrativos y las preferencias de correo reutilizan controles compartidos. En pantallas angostas los campos se apilan en orden de lectura.

## 0.18.0 · 2026-12-04

- El panel empieza por el correo o usuario. Las casillas municipales verificadas pueden administrar, la cuenta administrativa conserva el ingreso con contraseña y otros correos verificados pueden consultar el catálogo en modo lectura.
- Mi Primer Empleo incorpora la inscripción de empresas dentro del portal, la confirmación por correo y la revisión privada de las solicitudes en el panel y por MCP.
- La sección Para empleadores reúne la presentación de vacantes y los programas de contratación y formación. La navegación, el pie y el asistente enlazan a los programas y sus trámites.
- La instalación requiere aplicar las migraciones de la cola de códigos, las inscripciones de empresas y el acceso de las sesiones antes de reiniciar la web y el worker de correo.

## 0.17.0 · 2026-12-03

- Las fichas de ofertas usan enlaces con el nombre del puesto y su identificador. Los enlaces numéricos siguen funcionando. El contenido mantiene su espacio durante la carga, el botón dice «Postularme» y el pie enlaza a Vaca Inteligente.
- Se unificaron formularios, tarjetas y estilos de texto, y se organizaron las acciones, el formato de fechas, el contenido y la documentación por módulo.
- El panel permite preparar una oferta a partir de una propuesta de empleo aprobada, conservarla como borrador o publicarla abierta a postulaciones. La propuesta guarda el vínculo a su oferta.
- La instancia de demostración incluye datos identificados para recorrer ofertas, postulaciones, propuestas, suscripciones e historial. Los contactos de demostración quedan fuera de los envíos masivos.
- El acceso al panel exige una cuenta administradora activa desde el inicio de sesión. MCP amplía la cobertura de las operaciones administrativas y vincula los permisos a su cuenta.
- Las decisiones de propuestas por MCP requieren `confirm: true`, tanto individuales como por lote. La publicación desde una propuesta tiene la misma confirmación.
- El asistente responde saludos informales y reconoce correcciones. Las consultas libres usan el contexto actual sin caché de respuestas ni pausa de tres turnos. El chat muestra la pregunta enseguida y revela la respuesta progresivamente.

## 0.16.1 · 2026-12-03

- La conexión y los esquemas de Drizzle viven en un módulo de base de datos independiente. Se separaron las operaciones de suscripciones, propuestas y correo, y se documentaron las responsabilidades de servicios, bibliotecas y utilidades.
- El portal y el panel reutilizan los cuerpos de tabla, grupos de formulario y desplegables del kit. El selector y el calendario tienen módulos propios y mejor manejo de teclas.
- El filtro de Postulaciones vuelve a cargar las ofertas eliminadas con registros históricos. La ficha de revisión y sus avisos usan el catálogo en español y se comparten entre las vistas del panel.
- Los enlaces directos a Ofertas y Alertas conservan el desplazamiento si la sección se renderiza después de la carga inicial.

## 0.16.0 · 2026-12-03

- Los tipos de dominio, contratos de API y propiedades de la interfaz se organizan por módulo. Los contratos de entrada y salida siguen validándose con Zod.
- Las notificaciones, la selección masiva, el diálogo de postulantes y el asistente usan Zustand con proveedores de alcance acotado. El asistente conserva sesiones de interfaz independientes entre la página y la burbuja.
- Las solicitudes del diálogo de postulantes y del chat se cancelan cuando se desmonta su interfaz.

## 0.15.0 · 2026-12-03

- Ofertas y Alertas viven en la portada. Las URLs anteriores redirigen a su sección y se conservan las fichas de las ofertas.
- El portal reutiliza la caché para el listado y las fichas públicas, invalida el catálogo cuando cambia una oferta y sirve las guías informativas como páginas estáticas.
- El portal y el panel reutilizan tablas, encabezados ordenables y componentes con variantes. Los contratos de validación y los datos estáticos se organizan por módulo.
- Cada entidad declara su tabla o vista de Drizzle junto a sus servicios. El esquema se instala con migraciones versionadas y el catálogo inicial se carga por separado. Consultá la guía de publicación para actualizar instalaciones anteriores.

## 0.14.0 · 2026-12-03

- El asistente usa Gemini para responder consultas libres con fuentes del portal y reutiliza respuestas para preguntas equivalentes cuando coinciden el catálogo y el contexto.
- La documentación se organiza por portal, panel, integraciones, desarrollo y operación.
- El portal y el panel comparten formularios, tablas, pestañas, avisos y variantes tipográficas. Los textos del panel, los errores de sus acciones y las plantillas de correo usan el catálogo en español.
- Better Auth gestiona las sesiones y los roles del panel. La primera activación requiere un `BETTER_AUTH_SECRET` estable. La cuenta administrativa inicial se importa desde la configuración existente y las sesiones anteriores deben volver a iniciarse.
- Los contratos de la API validan solicitudes y respuestas con Zod. La persistencia usa los constructores de Drizzle y SQL parametrizado para las operaciones específicas de SQLite.
- Una credencial MCP con permiso de Administración habilita 28 herramientas privadas. Los tokens existentes conservan Lectura y el panel permite emitir y revocar credenciales.

## 0.13.1 · 2026-12-03

- El asistente responde a saludos, deriva pedidos de contacto y usa los últimos turnos del chat para interpretar preguntas de seguimiento.

## 0.13.0 · 2026-12-03

- El mapa del pie usa los colores del portal y destaca la Oficina de Empleo y la estación Caseros. El enlace «Cómo llegar» abre las indicaciones.
- La guía de CV comparte ilustraciones con el centro de ayuda y agrega color, ayudas por campo y transiciones que respetan la preferencia de movimiento reducido.
- El asistente orienta ante consultas generales sobre el portal y búsquedas con errores comunes de tipeo. Las preguntas libres se habilitan nuevamente al vencer la ventana de tres consultas por minuto.

## 0.12.0 · 2026-12-03

- La guía de CV incorpora cuatro modelos descargables, ejemplos de redacción y un generador de instrucciones para IA en dos pasos con ayuda por campo.

## 0.11.0 · 2026-12-03

- Mi perfil reúne las sesiones abiertas de la cuenta y las credenciales de integración con creación, vencimiento, último uso y revocación.
- El servidor MCP permite consultar ofertas publicadas y las guías del panel. Su documentación de API se genera con el catálogo que sirve la aplicación.
- La base de conocimiento del panel permite buscar instrucciones por módulo y consultarlas desde una burbuja de ayuda propia.

## 0.10.2 · 2026-12-03

- La tarjeta de postulación baja y se desvanece en el lateral. Luego aparece debajo del texto con su ancho definitivo.
- El logo municipal aparece en la columna izquierda del pie, encima de los canales de empleo y separado por una línea blanca.

## 0.10.1 · 2026-12-03

- La tarjeta de postulación se desplaza hasta el pie de la columna de lectura antes de ampliarse al ancho de esa columna.

## 0.10.0 · 2026-12-03

- Al salir de vista el encabezado de una oferta, aparece una barra fija con el puesto, la vuelta al listado y el acceso a la postulación. Los enlaces del índice dejan visible el título de la sección.

## 0.9.0 · 2026-12-03

- La ficha de oferta destaca la sección en lectura, acompaña el desplazamiento con el acceso a la postulación y muestra ofertas relacionadas por rubro y localidad.

## 0.8.0 · 2026-12-03

- El asistente se abre desde Ayuda y envía la consulta con Enter. Si no reconoce una pregunta sobre el portal o sus ofertas, ofrece atención por WhatsApp.
- Las pantallas incorporan transiciones que respetan la preferencia de movimiento reducido. El directorio utiliza el selector compartido para ordenar las ofertas.

## 0.7.0 · 2026-12-03

- El centro de ayuda incorpora un buscador, tarjetas ilustradas y accesos a guías, preguntas frecuentes y glosario. La guía para armar el CV tiene una página propia que conserva el puesto de la postulación.

## 0.6.0 · 2026-12-03

- El historial administrativo reúne únicamente operaciones que cambiaron datos, incluso al consultar el detalle o filtrar registros de versiones anteriores.
- Postulaciones reúne los datos de cada persona, sus respuestas y su CV en un diálogo. La revisión requiere descargar el CV y se puede anular.
- El paso de carga del CV enlaza a una guía con ejemplos y un generador de instrucciones para preparar un currículum adaptado al puesto.

## 0.5.0 · 2026-12-03

- El panel confirma los cambios con avisos y agrupa en el historial los registros afectados por cada acción. El detalle permite comparar los valores anteriores y posteriores.

## 0.4.0 · 2026-12-03

- El panel unifica los selectores y permite ordenar desde los encabezados. En ofertas y propuestas, la selección por filtro y las acciones masivas muestran el alcance y el resultado de cada operación.

## 0.3.1 · 2026-12-03

- El campo de requisitos excluyentes personalizados indica que se debe escribir un requisito por línea.

## 0.3.0 · 2026-12-03

- La creación de ofertas separa la ficha del puesto y la configuración de la postulación. La Oficina puede elegir la localidad, detallar tareas y requisitos, agregar preguntas y revisar los campos que verá el postulante antes de publicar.
- En dominios de demostración, todas las páginas indican que se deben usar datos ficticios y enlazan al código público. La ficha del puesto admite opciones rápidas de requisitos, condiciones de trabajo y accesibilidad.

## 0.2.1 · 2026-12-03

- La ventana de postulaciones de una oferta muestra una tabla con datos de contacto, fecha y estado. Los íconos de acción muestran su etiqueta al pasar el puntero o enfocarlos con el teclado.

## 0.2.0 · 2026-12-03

- Las personas que buscan empleo pueden filtrar ofertas por puesto, localidad y sector, consultar las condiciones y completar la postulación por pasos con su CV.
- El portal incluye un asistente de empleo, guías de uso, preguntas frecuentes y fichas públicas que se pueden compartir con una vista previa.
- Los suscriptores pueden elegir sectores y confirmar su dirección de correo. El boletín reúne las novedades en una edición diaria o semanal y ofrece un enlace de baja.
- Empresas y vecinos pueden proponer búsquedas o actividades. La Oficina de Empleo recibe las propuestas para revisión una vez confirmado el correo de contacto.
- El equipo administrador puede publicar, guardar borradores, archivar ofertas, revisar postulaciones y gestionar la frecuencia de los boletines.
- El rastreo está bloqueado en el dominio previo al lanzamiento. Las etiquetas SEO, el sitemap y las migas de pan están preparados para el origen municipal.

El desarrollo inicial usó la versión de paquete `0.1.0` y quedó registrado en el historial de Git sin una etiqueta de lanzamiento.
