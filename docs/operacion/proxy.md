# Proxy, certificados, CDN y sesiones confiables

## nginx y HTTPS

El vhost se instala en `/etc/nginx/sites-available/empleo3f.vacainteligente.com` y se habilita mediante enlace en `sites-enabled`. HTTP deriva a HTTPS salvo el desafío de Certbot en `/.well-known/acme-challenge/`, servido desde `/var/www/letsencrypt`. El proxy HTTPS apunta a `http://[::1]:3483`, conserva el host y reenvía el protocolo HTTPS a Next.js. Este enlace y `HOSTNAME=localhost` deben coincidir para que las reescrituras de idioma funcionen. El vhost admite hasta 12 MB por solicitud; los límites de CV se validan en la aplicación.

Para este hostname se emitió un certificado dedicado con Certbot webroot. En un traslado a otro dominio verificá que el DNS llegue al origen y que el desafío sea accesible por HTTP. Solicitá el certificado del nuevo hostname antes de habilitar el vhost HTTPS.

```sh
certbot certonly --webroot -w /var/www/letsencrypt -d "$public_hostname" --cert-name "$public_hostname" --keep-until-expiring
nginx -t && systemctl reload nginx
systemctl status certbot.timer
```

## CDN e indexación

Cloudflare está delante del origen. Al cambiar las reglas de indexación, verificá el contenido exacto de `/robots.txt` en el navegador público y desde el servidor con `curl --resolve "$public_hostname:443:127.0.0.1" "https://$public_hostname/robots.txt"`. Revisá también la etiqueta robots del HTML, las cabeceras y la respuesta del sitemap. En el host de pruebas se espera `Disallow: /`. Si el origen ya responde la política nueva pero el CDN conserva la anterior, purgá la URL exacta mediante **Custom Purge → URL** en la zona de Cloudflare. En esta instalación se ha observado una caché de cuatro horas para robots. Un parámetro de consulta puede ayudar a diagnosticarla, pero la verificación final debe usar la URL sin parámetros. [Purga de una URL en Cloudflare](https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-single-file/)

## Metadatos de las sesiones administrativas

El perfil muestra las sesiones de la cuenta, su última actividad con precisión de un minuto y el vencimiento. El navegador y el sistema operativo se estiman a partir del agente informado al iniciar sesión. Las sesiones emitidas antes de la actualización se incorporan cuando vuelven a autenticarse con su cookie vigente.

Para informar IP y ubicación, configurá un secreto aleatorio de al menos 32 caracteres en `ADMIN_SESSION_PROXY_SECRET` y en el proxy de ingreso. El proxy debe eliminar los valores de `X-Empleo-Proxy-Key`, `X-Empleo-Client-IP` y `X-Empleo-Client-Location` que lleguen desde el cliente antes de fijar los suyos. Enviá el secreto en `X-Empleo-Proxy-Key` y una única IP obtenida de la conexión confiable en `X-Empleo-Client-IP`. Si el proxy ya dispone de una ubicación aproximada de confianza, puede enviarla en `X-Empleo-Client-Location`. Protegé el tramo interno y restringí el acceso al origen. Con el secreto vacío, la interfaz muestra «Sin informar». El portal no consulta servicios públicos de geolocalización.

Cuando Cloudflare está delante, aceptá cabeceras de dirección o país del CDN únicamente si el par de red pertenece a un ingreso de Cloudflare validado. En un ingreso directo usá la dirección del par y omití el país si se desconoce. Revisá los cambios de vhost con `nginx -t` antes de recargar. Al rotar la clave del proxy, coordiná el valor del vhost y el del servicio web. En los registros de soporte omití las direcciones personales y el valor de la clave.

[Volver al índice de operación](../despliegue.md)
