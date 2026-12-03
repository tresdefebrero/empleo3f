# Operación de Empleo 3F

La instalación en `dl-latest` sirve [el portal](https://empleo3f.vacainteligente.com) mediante Cloudflare, nginx y Next.js. SQLite guarda las ofertas, los CV y las colas de correo fuera de los directorios de publicación. La política de publicación reserva la indexación para el dominio municipal autorizado bajo `tresdefebrero.gob.ar`. El servidor de pruebas es accesible por enlace directo.

## Publicar una revisión

Iniciá el procedimiento sólo cuando el usuario pida explícitamente `release` para la entrega actual. Terminar una tarea o tener una aprobación anterior no autoriza comprobaciones, pushes, etiquetas, publicaciones ni despliegues. Con el pedido vigente, seguí [Versiones](versiones.md), elegí el SHA completo aprobado y verificá el contenido que se va a publicar. El despliegue transfiere únicamente el árbol registrado en Git. Para actualizar la rama pública, hacé un push normal a `main`. Ante un rechazo por historial divergente, revisá la diferencia antes de continuar.

```sh
set -eu
git rev-parse --verify "${RELEASE_SHA:?Definí el SHA aprobado}^{commit}" >/dev/null
release=$(git rev-parse --short=7 "$RELEASE_SHA")
git push origin "$RELEASE_SHA:refs/heads/main"
ssh dl-latest "test ! -e /srv/empleo3f/releases/$release && install -d -m 0755 -o empleo3f -g empleo3f /srv/empleo3f/releases/$release"
git archive "$RELEASE_SHA" | ssh dl-latest "runuser -u empleo3f -- tar -xf - -C /srv/empleo3f/releases/$release"
```

En el servidor, usá el mismo identificador para instalar dependencias fijadas por el lockfile y compilar como el usuario del servicio. La instalación actual usa Node 22 y Linux x86-64. Si cambia el dominio, configurá también el origen público antes de compilar para que las rutas generadas utilicen el destino correcto.

```sh
set -eu
cd "/srv/empleo3f/releases/${release:?Definí el identificador de la revisión}"
public_origin=$(sed -n 's/^APP_BASE_URL=//p' /etc/empleo3f/portal.env)
runuser -u empleo3f -- env HOME=/var/lib/empleo3f NEXT_TELEMETRY_DISABLED=1 npm ci --cache /tmp/empleo3f-npm-cache --no-fund --no-audit
runuser -u empleo3f -- env HOME=/var/lib/empleo3f NEXT_TELEMETRY_DISABLED=1 APP_BASE_URL="$public_origin" NODE_OPTIONS=--max-old-space-size=2048 npm run build
/srv/empleo3f/activate-release "$release"
```

El activador instalado copia los recursos públicos, `.next/static` y el catálogo inicial a la distribución standalone, asigna el árbol a root, conecta la caché de imágenes persistente y cambia `/srv/empleo3f/current` de forma atómica. Reinicia los dos servicios y verifica `/ofertas` por HTTPS contra nginx en el origen. Si falla ese control, vuelve al enlace anterior. El worker usa el árbol completo de la revisión, incluidas sus dependencias y las fuentes de los informes PDF. El directorio privado de datos se conserva en cada cambio de versión.

Verificá tanto el proceso como la ruta pública después de publicar. Comprobá que una petición anónima a `/admin/suscripciones` redirija a `/admin/login`. Para probar informes en el servidor, `node --import tsx --test tests/application-pdf.test.ts` usa una base en memoria. La prueba opcional de extracción de texto requiere Poppler. El comando `npm run seed:local` se reserva para el entorno local.

```sh
readlink /srv/empleo3f/current
for unit in empleo3f-web empleo3f-mail; do
  systemctl show "$unit" -p ActiveState -p MainPID -p NRestarts
  readlink "/proc/$(systemctl show -p MainPID --value "$unit")/cwd"
done
curl -fsS -o /dev/null -w '%{http_code}\n' https://empleo3f.vacainteligente.com/ofertas
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' https://empleo3f.vacainteligente.com/admin/suscripciones
```

Para volver a la revisión anterior, comprobá que todavía existe en `/srv/empleo3f/releases/` y ejecutá `/srv/empleo3f/activate-release "$previous_release"` como root. Verificá el servicio, el worker y la compatibilidad del esquema persistente. La reversión del código conserva las postulaciones recibidas desde el despliegue. Mantené la versión activa y la última versión recuperable al limpiar compilaciones anteriores.

## Servicios y secretos

| Elemento | Configuración de la instalación |
| --- | --- |
| Web | `empleo3f-web.service` ejecuta `/usr/bin/node .next/standalone/server.js` desde la revisión activa. Node se enlaza a `localhost:3483` sobre IPv6. |
| Correo | `empleo3f-mail.service` ejecuta `/usr/bin/node --import tsx scripts/mail-worker.ts` desde el mismo enlace. Conserva estado de entrega en SQLite. |
| Datos | `/var/lib/empleo3f`, propiedad de `empleo3f`, modo `0700`; la base `empleo.sqlite` tiene modo `0600` y usa WAL. |
| Entorno | `/etc/empleo3f/portal.env`, propiedad de root, modo `0600`, define `NODE_ENV`, `HOSTNAME`, `PORT`, `APP_BASE_URL`, `EMPLEO_DATA_DIR`, credenciales administrativas y transporte de correo. |
| Asistente | `/etc/empleo3f/gemini.env`, propiedad de root, modo `0600`, inyecta la clave dedicada al servicio web mediante `EnvironmentFile=`. |

Para rotar un secreto, generá uno propio del portal y reemplazá el archivo correspondiente por el canal SSH restringido, conservando propietario y permisos. La contraseña administrativa inicial se generó con 32 bytes aleatorios. Actualizá la copia privada del operador mediante un gestor de secretos o archivo de modo `0600`. Evitá registrar valores en Git, el historial de comandos o salidas de diagnóstico. Después de una rotación, reiniciá los servicios que consumen ese archivo y verificá el acceso sin mostrar la credencial.

Usá `systemctl cat empleo3f-web empleo3f-mail` para comprobar las unidades instaladas, y `journalctl -u empleo3f-web -u empleo3f-mail --since '15 minutes ago'` para revisar errores recientes desde una sesión privada. Una modificación de las unidades requiere `systemctl daemon-reload`. Los servicios se habilitan con `systemctl enable --now empleo3f-web empleo3f-mail`.

## Postfix y comprobación de entrega

La configuración activa usa `MAIL_TRANSPORT=sendmail` y `MAIL_FROM=empleo3f@smtp.vacainteligente.com`. El generador añade el nombre visible «Empleo 3F». En este host compartido, `authorized_submit_users` permite a root y al usuario Unix `empleo3f`. La política de remitente de sobre usa `hash:/etc/postfix/empleo3f-local-senders, static:*`. La tabla asigna al usuario del portal su única dirección autorizada y conserva el comportamiento anterior de root.

El worker recibe el grupo suplementario `postdrop` y acceso de escritura a la base privada y a `/var/spool/postfix/maildrop`. Al modificar la tabla de remitentes, guardá la configuración previa y verificá que las reglas existentes de otros servicios se preserven. Reconstruí el mapa con `postmap hash:/etc/postfix/empleo3f-local-senders`, validá el resultado con `postmap -q empleo3f hash:/etc/postfix/empleo3f-local-senders` y aplicá `postfix check && postfix reload`.

Para un ejemplo solicitado, ejecutá una sola vez `npm run mail:newsletter-example -- DIRECCION_AUTORIZADA` desde la revisión activa con el usuario, los grupos y el `EnvironmentFile` del worker. Puede usarse una unidad transitoria de systemd con esas propiedades. El ejemplo toma hasta tres ofertas abiertas y utiliza el diseño del boletín vigente. Registrá el identificador impreso por el comando. En `/var/log/mail.log`, buscá ese `message-id`; luego buscá el identificador de cola de Postfix para ese destinatario. `status=sent` junto con la aceptación SMTP del servidor remoto confirma la entrega al servidor de destino. Si continúa en cola, seguí ese mismo identificador con `postqueue`; para un rechazo revisá el diagnóstico antes de iniciar otro envío. La ubicación final en la bandeja del destinatario sólo la puede verificar el receptor.

## nginx, TLS y CDN

El vhost se instala en `/etc/nginx/sites-available/empleo3f.vacainteligente.com` y se habilita mediante enlace en `sites-enabled`. HTTP deriva a HTTPS salvo el desafío de Certbot en `/.well-known/acme-challenge/`, servido desde `/var/www/letsencrypt`. El proxy HTTPS apunta a `http://[::1]:3483`, conserva el host y reenvía el protocolo HTTPS a Next.js. Este enlace y `HOSTNAME=localhost` deben coincidir para que las reescrituras de idioma funcionen. El vhost admite hasta 12 MB por solicitud; los límites de CV se validan en la aplicación.

Para este hostname se emitió un certificado dedicado con Certbot webroot. En un traslado a otro dominio verificá que el DNS llegue al origen y que el desafío sea accesible por HTTP. Solicitá el certificado del nuevo hostname antes de habilitar el vhost HTTPS.

```sh
certbot certonly --webroot -w /var/www/letsencrypt -d "$public_hostname" --cert-name "$public_hostname" --keep-until-expiring
nginx -t && systemctl reload nginx
systemctl status certbot.timer
```

Cloudflare está delante del origen. Al cambiar las reglas de indexación, verificá el contenido exacto de `/robots.txt` en el navegador público y desde el servidor con `curl --resolve "$public_hostname:443:127.0.0.1" "https://$public_hostname/robots.txt"`. Revisá también la etiqueta robots del HTML, las cabeceras y la respuesta del sitemap. En el host de pruebas se espera `Disallow: /`. Si el origen ya responde la política nueva pero el CDN conserva la anterior, purgá la URL exacta mediante **Custom Purge → URL** en la zona de Cloudflare. En esta instalación se ha observado una caché de cuatro horas para robots. Un parámetro de consulta puede ayudar a diagnosticarla, pero la verificación final debe usar la URL sin parámetros. [Purga de una URL en Cloudflare](https://developers.cloudflare.com/cache/how-to/purge-cache/purge-by-single-file/)

## Copias y recuperación de SQLite

No se identificó un temporizador de respaldo específico de esta aplicación en el host. Para producir una copia coherente con el portal en funcionamiento, usá la API de backup de SQLite. Los CV y los datos de contacto están incluidos en esta base. Ejecutá como root, aplicá cifrado y control de acceso al transferir una copia fuera del host y acordá una política de retención con el responsable de los datos.

```sh
umask 077
install -d -m 0700 /var/backups/empleo3f
python3 - <<'PY'
import sqlite3
from datetime import datetime, timezone
from pathlib import Path
name = datetime.now(timezone.utc).strftime("empleo-%Y%m%dT%H%M%SZ.sqlite")
backup = Path("/var/backups/empleo3f") / name
with sqlite3.connect("file:/var/lib/empleo3f/empleo.sqlite?mode=ro", uri=True) as source, sqlite3.connect(backup) as destination:
    source.backup(destination)
    assert destination.execute("PRAGMA integrity_check").fetchone() == ("ok",)
print(backup)
PY
```

Para recuperar una copia, validá primero su integridad y su fecha en una ubicación de ensayo. Coordiná la ventana de recuperación porque se reemplazarán los cambios posteriores al respaldo elegido. Detené `empleo3f-web` y `empleo3f-mail`, guardá una copia de la base actual y usá la misma API de backup con el origen y el destino invertidos. Conservá el propietario `empleo3f` y modo `0600` en el archivo de destino, verificá `PRAGMA integrity_check` y arrancá ambas unidades. Revisá la cola de correo antes de reanudar entregas para evitar reenvíos de mensajes ya aceptados después de la fecha de respaldo. Las credenciales y la configuración de nginx, systemd y Postfix requieren copias separadas con permisos restringidos.


## Metadatos de las sesiones administrativas

El perfil muestra las sesiones de la cuenta, su última actividad con precisión de un minuto y el vencimiento. El navegador y el sistema operativo se estiman a partir del agente informado al iniciar sesión. Las sesiones emitidas antes de la actualización se incorporan cuando vuelven a autenticarse con su cookie vigente.

Para informar IP y ubicación, configurá un secreto aleatorio de al menos 32 caracteres en `ADMIN_SESSION_PROXY_SECRET` y en el proxy de ingreso. El proxy debe eliminar los valores de `X-Empleo-Proxy-Key`, `X-Empleo-Client-IP` y `X-Empleo-Client-Location` que lleguen desde el cliente antes de fijar los suyos. Enviá el secreto en `X-Empleo-Proxy-Key` y una única IP obtenida de la conexión confiable en `X-Empleo-Client-IP`. Si el proxy ya dispone de una ubicación aproximada de confianza, puede enviarla en `X-Empleo-Client-Location`. Protegé el tramo interno y restringí el acceso al origen. Con el secreto vacío, la interfaz muestra «Sin informar». El portal no consulta servicios públicos de geolocalización.
