# Relevamiento de Empleo 3F

El 3 de diciembre de 2026 se revisaron los 60 enlaces del [directorio público de la Oficina de Empleo](https://linktr.ee/empleo3f). Había 59 avisos numerados y un canal general de WhatsApp. Cada código del catálogo identifica un aviso de preselección de la Oficina de Empleo. El empleador puede ser una organización del distrito o de otra localidad.

| Resultado observado | Cantidad | Registro |
| --- | ---: | --- |
| Formularios abiertos | 56 | La vista del postulante ofrecía «Siguiente» o «Enviar». |
| Formularios cerrados | 3 | 1410 Chofer, 1390 Operario de torno CNC y/o centro de mecanizado y 1277 Oficial Mecánico. La fuente indicaba el cierre. |
| Formularios abiertos de una página | 3 | 1489 Administrativo/a Contable, 1487 Operario de producción y 1486 Clarkista. Se vieron las preguntas hasta el botón de envío. |
| Formularios abiertos por secciones | 53 | Se vieron las preguntas iniciales y el botón para continuar. Las secciones siguientes requieren completar los campos obligatorios y adjuntar un archivo. |
| Campos de formulario visibles | 468 | Incluyen opciones, obligatoriedad, fechas, correo y adjuntos. Las etiquetas conservan la redacción de cada aviso. |
| Canal general de contacto | 1 | El enlace abre un mensaje editable para futuras búsquedas. |

## Alcance y procedencia

Los 56 formularios abiertos requerían iniciar sesión en Google para ver la candidatura. Se inspeccionó individualmente su vista de postulante con una sesión iniciada. Se registraron los encabezados, descripciones, localidades explícitas, preguntas, opciones y estados visibles. Los datos de la cuenta, respuestas privadas y archivos de postulantes quedan fuera del catálogo. Durante el relevamiento se realizaron únicamente lecturas. Un título o enlace en Linktree, por sí solo, no confirma que un formulario acepte respuestas.

El valor `applicationFieldsComplete` distingue los tres formularios abiertos observados hasta el final de aquellos en los que hay secciones pendientes de verificación. En los formularios cerrados se registra `false`, pues las preguntas históricas no son visibles. Las descripciones de los avisos abiertos proceden de los formularios. «Sin especificar» indica que no se identificó una localidad de trabajo concreta. La lista de partidos donde puede residir el aspirante se conserva como respuesta de formulario, separada de la localidad de trabajo. El texto de cabecera de Google en inglés «Email» se conserva como etiqueta de origen. El portal representa los controles que registran el correo de la cuenta con un campo de correo genérico.

En la búsqueda 1513 el campo de carga muestra un asterisco y la instrucción para adjuntar un PDF, sin un nombre descriptivo legible. Se usa la etiqueta «Adjuntar archivo». El adjunto se registra según su función en la fuente; los límites del almacenamiento propio del portal pueden diferir de los de Google. En algunas búsquedas el formulario pide dos campos de correo, que figuran por separado en el relevamiento.

## WhatsApp

El enlace «¿No encontrás tu búsqueda?» abre WhatsApp para el número **+54 9 11 3182 4779**. La plantilla pide nombre completo, DNI, fecha de nacimiento, localidad, nivel educativo, correo, información sobre CUD y CV actualizado. En `src/data/offers/sources.json` se conservan la URL oficial y el texto de la plantilla. Es un canal general para futuras búsquedas, separado de los 59 avisos. No se contactó al número durante la implementación.

## Actualización

Ejecutar `python3 scripts/crawl-empleo3f.py` desde la raíz del repositorio. Para revisar un cambio fuera de los archivos activos, usar `python3 scripts/crawl-empleo3f.py --output /ruta/de/revision`. El script usa la biblioteca estándar de Python 3 y consultas GET a la página de Linktree y páginas públicas de Google Forms. Escribe el catálogo y la procedencia en `src/data/offers` de manera atómica por archivo.

El rastreador vuelve a recorrer cada enlace del índice. Para una URL sin cambios que vuelve a pedir sesión conserva el último detalle observado, su método de verificación y su fecha. Una URL nueva o reemplazada que no pueda verificarse se incorpora con estado «unverified». La fuente que confirma un cierre actualiza el estado a «closed». Los avisos ausentes del índice actual salen de la semilla. La sincronización de los datos de producción debe gestionar los avisos históricos con postulaciones según las reglas de persistencia de la aplicación.

Cuando Google exige autenticación, el rastreador anónimo registra `sign_in_required`. Para completar una nueva ficha se puede revisar manualmente su vista de postulante y actualizar la semilla y la fecha de verificación. Para completar secciones adicionales sin introducir datos de prueba en el original, la Oficina puede facilitar una copia autorizada de la definición del formulario. `sources.json` separa la fecha de revisión del índice, la comprobación del acceso público y la última verificación de cada ficha.
