# Publicar y revertir una revisión

Abrí este procedimiento ante un pedido explícito de `release`. Identificá el SHA completo aprobado y guardá el destino del enlace `/srv/empleo3f/current` para poder volver a esa revisión. Revisá el espacio disponible en los volúmenes de compilación, datos y temporales antes de instalar dependencias. [Versiones](../versiones.md) · [Espacio en disco](diagnostico.md#compilación-interrumpida-por-falta-de-espacio)

## Transferir y activar

Para activar una revisión que reúne el catálogo y las alertas en la portada, actualizá el control HTTPS de `/srv/empleo3f/activate-release` para exigir un 200 en `/`. El control anterior espera un 200 en `/ofertas`, que ahora devuelve un 308 hacia `/#ofertas`. La portada también devuelve un 200 en la revisión anterior, por lo que sirve para comprobar una reversión.

El despliegue transfiere únicamente el árbol registrado en Git. Para actualizar la rama pública, hacé un push normal a `main`. Ante un rechazo por historial divergente, revisá la diferencia antes de continuar.

```sh
set -eu
git rev-parse --verify "${RELEASE_SHA:?Definí el SHA aprobado}^{commit}" >/dev/null
release=$(git rev-parse --short=7 "$RELEASE_SHA")
git push origin "$RELEASE_SHA:refs/heads/main"
ssh dl-latest "test ! -e /srv/empleo3f/releases/$release && install -d -m 0755 -o empleo3f -g empleo3f /srv/empleo3f/releases/$release"
git archive "$RELEASE_SHA" | ssh dl-latest "runuser -u empleo3f -- tar -xf - -C /srv/empleo3f/releases/$release"
```

Antes de la primera publicación con Drizzle, prepará un directorio nuevo, por ejemplo `/var/lib/empleo3f/drizzle`, y tomá una copia de la base actual. Si hay registros que deben seguir disponibles, acordá su importación antes de activar la revisión. Registrá el valor anterior de `EMPLEO_DATA_DIR` para poder revertir la web y el worker juntos. [Copias y recuperación](datos.md)

En una sesión en el servidor, definí la variable `release` con el mismo identificador que quedó en la ruta remota. Usá ese identificador para instalar dependencias fijadas por el lockfile y compilar como el usuario del servicio. La instalación actual usa Node 22 y Linux x86-64. Si cambia el dominio, configurá también el origen público antes de compilar para que las rutas generadas utilicen el destino correcto.

```sh
set -eu
cd "/srv/empleo3f/releases/${release:?Definí el identificador de la revisión}"
public_origin=$(sed -n 's/^APP_BASE_URL=//p' /etc/empleo3f/portal.env)
runuser -u empleo3f -- env HOME=/var/lib/empleo3f NEXT_TELEMETRY_DISABLED=1 npm ci --cache /tmp/empleo3f-npm-cache --no-fund --no-audit
data_dir=${DATA_DIR:?Definí el directorio de datos de la revisión}
runuser -u empleo3f -- env EMPLEO_DATA_DIR="$data_dir" npm run db:migrate
runuser -u empleo3f -- env EMPLEO_DATA_DIR="$data_dir" npm run db:seed
runuser -u empleo3f -- env HOME=/var/lib/empleo3f NEXT_TELEMETRY_DISABLED=1 APP_BASE_URL="$public_origin" NODE_OPTIONS=--max-old-space-size=2048 npm run build
```

Antes de la primera activación con el catálogo en `src/data/offers/`, revisá el activador instalado. Si todavía exige o copia `src/content/jobs.json`, retirale esa comprobación y esa copia. `db:seed` lee el catálogo desde el árbol completo de la revisión. La distribución standalone usa SQLite para consultar las ofertas. Comprobá la sintaxis del activador con `bash -n /srv/empleo3f/activate-release`.

Al activar una instalación que cambie de directorio, asigná `EMPLEO_DATA_DIR` en `/etc/empleo3f/portal.env` al valor usado para migrar. Si la activación vuelve al enlace anterior, restaurá también el valor de entorno anterior y reiniciá ambos servicios.

```sh
/srv/empleo3f/activate-release "$release"
```

El activador instalado copia los recursos públicos y `.next/static` a la distribución standalone, asigna el árbol a root, conecta la caché de imágenes persistente y cambia `/srv/empleo3f/current` de forma atómica. Reinicia los dos servicios y verifica la portada por HTTPS contra nginx en el origen. Si falla ese control, vuelve al enlace anterior. El worker usa el árbol completo de la revisión, incluidas sus dependencias y las fuentes de los informes PDF. Las revisiones posteriores de Drizzle reutilizan el directorio privado configurado.

Verificá tanto el proceso como la ruta pública después de publicar. Comprobá que una petición anónima a `/admin/suscripciones` redirija a `/admin/login`. Para probar informes en el servidor, `node --import tsx --test tests/application-pdf.test.ts` usa una base en memoria. La prueba opcional de extracción de texto requiere Poppler. El comando `npm run seed:local` se reserva para el entorno local.

```sh
readlink /srv/empleo3f/current
for unit in empleo3f-web empleo3f-mail; do
  systemctl show "$unit" -p ActiveState -p MainPID -p NRestarts
  readlink "/proc/$(systemctl show -p MainPID --value "$unit")/cwd"
done
curl -fsS -o /dev/null -w '%{http_code}\n' https://empleo3f.vacainteligente.com/
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' https://empleo3f.vacainteligente.com/ofertas
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' https://empleo3f.vacainteligente.com/alertas
curl -sS -o /dev/null -w '%{http_code} %{redirect_url}\n' https://empleo3f.vacainteligente.com/admin/suscripciones
```

## Volver a la revisión anterior

Para volver a la revisión anterior, comprobá que todavía existe en `/srv/empleo3f/releases/` y ejecutá `/srv/empleo3f/activate-release "$previous_release"` como root. Verificá el servicio, el worker y la compatibilidad del esquema persistente. Una reversión con el mismo directorio de datos conserva las postulaciones recibidas desde el despliegue. Si cambiaste de directorio, restaurá el valor anterior de `EMPLEO_DATA_DIR` antes de reiniciar. Los registros del esquema nuevo quedan en su propio directorio. El activador conserva la revisión anterior hasta verificar la respuesta HTTPS y los procesos web y de correo de la nueva revisión. Después elimina la anterior. Para recuperar una revisión ya eliminada, volvé a compilar el SHA compatible con los pasos de esta guía.

Si una migración impide ejecutar la versión previa, acordá la recuperación de datos antes de cambiar el enlace. [Copias y recuperación](datos.md)

[Volver al índice de operación](../despliegue.md)
