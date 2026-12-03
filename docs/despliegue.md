# Operación de Empleo 3F

La instalación en `dl-latest` sirve el portal a través de Cloudflare, nginx y Next.js. El sitio de pruebas admite acceso por enlace directo. La indexación está reservada al dominio municipal autorizado bajo `tresdefebrero.gob.ar`. [Abrir la instalación](https://empleo3f.vacainteligente.com)

## Publicar una revisión

Un pedido explícito de `release` habilita las comprobaciones, la publicación y el despliegue correspondientes a esa entrega. El usuario también puede autorizar expresamente integrar en `main` o subir esa integración al remoto como operación independiente. En ese caso la versión publicada y el entorno activo siguen en su revisión anterior. [Versiones e integración](versiones.md) · [Publicación y reversión](operacion/publicacion.md)

## Servicios y secretos

Consultá el recorrido de una solicitud, las unidades web y de correo, rutas de instalación, permisos y rotación de secretos. [Arquitectura y servicios](operacion/servicios.md)

## Postfix y comprobación de entrega

Seguí un mensaje desde el worker hasta la aceptación SMTP por el servidor de destino. [Correo y Postfix](operacion/correo.md)

## nginx, TLS y CDN

Configurá el ingreso, la renovación del certificado y las reglas de caché e indexación. [Proxy y CDN](operacion/proxy.md)

## Copias y recuperación de SQLite

Prepará una copia consistente con el portal en funcionamiento y consultá cómo restaurarla sin reenviar mensajes ya entregados. [Datos y recuperación](operacion/datos.md)

## Metadatos de las sesiones administrativas

La IP y la ubicación dependen de un ingreso de confianza. [Configuración de las sesiones](operacion/proxy.md#metadatos-de-las-sesiones-administrativas)

## Diagnóstico

Consultá los procedimientos para una compilación sin espacio, un 502, contenido desactualizado, una entrega de correo pendiente o una sesión sin datos de ubicación. [Diagnóstico de la instalación](operacion/diagnostico.md)
