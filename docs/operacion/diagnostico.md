# Diagnóstico de la instalación

## Compilación interrumpida por falta de espacio

Una compilación completa anterior encontró el disco sin espacio suficiente. Antes de reintentar una release, ubicá el volumen afectado y comprobá si se agotaron los bytes o los inodos. La instalación de dependencias, los archivos temporales de npm y la salida de Next.js pueden ocupar volúmenes distintos.

```sh
df -h /srv/empleo3f/releases /var/lib/empleo3f /tmp
df -i /srv/empleo3f/releases /var/lib/empleo3f /tmp
readlink -f /srv/empleo3f/current
du -sh /srv/empleo3f/releases/* /tmp/empleo3f-npm-cache
```

Identificá la revisión activa, la anterior recuperable y los directorios de trabajo de ambos procesos con los comandos de la [guía de publicación](publicacion.md). Conservá esos árboles completos, los datos privados y sus copias. El worker necesita dependencias y fuentes de la revisión incluso después de compilar la web.

Si falta espacio, las opciones son ampliar el volumen, utilizar otro volumen con capacidad para temporales o retirar una revisión fallida u obsoleta identificada por su SHA. Antes de retirar un árbol, verificá que ningún servicio o compilación lo use y que la reversión siga disponible. Para un reintento del mismo SHA, comprobá qué quedó del intento anterior y usá un directorio limpio. El procedimiento de transferencia detiene la operación si ya existe el destino. Activá sólo una compilación terminada.

## El origen devuelve 502

Compará el proceso principal y su directorio de trabajo con la revisión indicada por `current`. Revisá el estado de `empleo3f-web`, el registro reciente y el upstream de nginx. En esta instalación nginx conecta a `[::1]:3483`. Una unidad web activa con puerto o dirección diferentes puede producir el mismo síntoma que un proceso detenido. [Servicios](servicios.md) · [Proxy](proxy.md)

## El origen y el dominio público muestran versiones distintas

Compará la misma URL a través del CDN y con el origen usando TLS y el hostname real. Si el recurso difiere, revisá la política de caché y purgá la URL afectada. Para la indexación comprobá también sitemap y metadatos. [CDN e indexación](proxy.md#cdn-e-indexación)

## Falta un mensaje

Buscá el identificador de mensaje en los registros del worker y de Postfix y seguí el mismo identificador de cola hasta la respuesta SMTP. Antes de volver a enviar, determiná si el servidor remoto ya aceptó el original. [Correo y Postfix](correo.md)

## El perfil muestra «Sin informar»

Revisá el ingreso de confianza y la coincidencia del secreto entre nginx y el servicio web. Una sesión anterior puede carecer de metadatos. Para la comprobación usá un nuevo inicio de sesión autorizado. [Sesiones confiables](proxy.md#metadatos-de-las-sesiones-administrativas)

[Volver al índice de operación](../despliegue.md)
