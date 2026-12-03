# Base SQLite, copias y recuperación

La base persistente usa WAL y está en `<EMPLEO_DATA_DIR>/empleo.sqlite`. El ejemplo toma la copia de la instalación anterior en `/var/lib/empleo3f/empleo.sqlite`. Ajustá el origen a `EMPLEO_DATA_DIR` de la revisión activa. Una copia del archivo principal aislado puede omitir escrituras todavía presentes en el WAL. La API de respaldo produce una instantánea consistente mientras el servicio sigue recibiendo postulaciones.

## Crear una copia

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

## Restaurar una copia

Para recuperar una copia, validá primero su integridad y su fecha en una ubicación de ensayo. Coordiná la ventana de recuperación porque se reemplazarán los cambios posteriores al respaldo elegido. Detené `empleo3f-web` y `empleo3f-mail`, guardá una copia de la base actual y usá la misma API de backup con el origen y el destino invertidos. Conservá el propietario `empleo3f` y modo `0600` en el archivo de destino, verificá `PRAGMA integrity_check` y arrancá primero la unidad web. Revisá las colas restauradas frente a los envíos aceptados después de la fecha del respaldo antes de arrancar el worker. Las credenciales y la configuración de nginx, systemd y Postfix requieren copias separadas con permisos restringidos.

[Volver al índice de operación](../despliegue.md)
