# Arquitectura, servicios y secretos

Las solicitudes públicas pasan por Cloudflare, nginx y el proceso web. El worker de correo lee SQLite y entrega los mensajes a Postfix. Ambos procesos comparten la base y el enlace a la revisión activa. Una nueva versión debe conservar acceso a esos dos recursos.

| Elemento | Configuración de la instalación |
| --- | --- |
| Web | `empleo3f-web.service` ejecuta `/usr/bin/node .next/standalone/server.js` desde la revisión activa. Node se enlaza a `localhost:3483` sobre IPv6. |
| Correo | `empleo3f-mail.service` ejecuta `/usr/bin/node --import tsx scripts/mail-worker.ts` desde el mismo enlace. Conserva estado de entrega en SQLite. |
| Datos | `/var/lib/empleo3f`, propiedad de `empleo3f`, modo `0700`; la base `empleo.sqlite` tiene modo `0600` y usa WAL. |
| Entorno | `/etc/empleo3f/portal.env`, propiedad de root, modo `0600`, define `NODE_ENV`, `HOSTNAME`, `PORT`, `APP_BASE_URL`, `EMPLEO_DATA_DIR`, credenciales administrativas, `BETTER_AUTH_SECRET` y transporte de correo. |
| Asistente | `/etc/empleo3f/gemini.env`, propiedad de root, modo `0600`, inyecta la clave dedicada al servicio web mediante `EnvironmentFile=`. |

Para rotar un secreto, generá uno propio del portal y reemplazá el archivo correspondiente por el canal SSH restringido, conservando propietario y permisos. Actualizá la copia privada del operador mediante un gestor de secretos o archivo de modo `0600`. Evitá registrar valores en Git, el historial de comandos o salidas de diagnóstico. Después de una rotación, reiniciá los servicios que consumen ese archivo y verificá el acceso sin mostrar la credencial.

Usá `systemctl cat empleo3f-web empleo3f-mail` para comprobar las unidades instaladas, y `journalctl -u empleo3f-web -u empleo3f-mail --since '15 minutes ago'` para revisar errores recientes desde una sesión privada. Una modificación de las unidades requiere `systemctl daemon-reload`. Los servicios se habilitan con `systemctl enable --now empleo3f-web empleo3f-mail`.

La configuración privada es independiente del archivo de distribución. Para diagnosticar una unidad, compartí únicamente el nombre de la variable ausente, la ruta o el código del error. Las salidas completas de entorno, las URL de confirmación y las cabeceras del proxy pueden contener credenciales.

Better Auth requiere `BETTER_AUTH_SECRET` de al menos 32 caracteres y el origen público en `APP_BASE_URL`. `ADMIN_USERNAME` y `ADMIN_PASSWORD` crean la cuenta inicial una sola vez. La contraseña de una cuenta ya creada se administra en Better Auth. Al verificar por primera vez un buzón del dominio exacto `tresdefebrero.gob.ar`, el portal crea una cuenta con rol administrativo si esa dirección todavía no tiene cuenta. Las cuentas existentes conservan su rol y sus restricciones de acceso. [Ingreso al panel](../admin/perfil.md#ingresar-al-panel)

[Volver al índice de operación](../despliegue.md)
