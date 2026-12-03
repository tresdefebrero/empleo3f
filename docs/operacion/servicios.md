# Arquitectura, servicios y secretos

Las solicitudes públicas pasan por Cloudflare, nginx y el proceso web. El worker de correo lee SQLite y entrega los mensajes a Postfix. Ambos procesos comparten la base y el enlace a la revisión activa. Una nueva versión debe conservar acceso a esos dos recursos.

| Elemento | Configuración de la instalación |
| --- | --- |
| Web | `empleo3f-web.service` ejecuta `/usr/bin/node .next/standalone/server.js` desde la revisión activa. Node se enlaza a `localhost:3483` sobre IPv6. |
| Correo | `empleo3f-mail.service` ejecuta `/usr/bin/node --import tsx scripts/mail-worker.ts` desde el mismo enlace. Conserva estado de entrega en SQLite. |
| Datos | `/var/lib/empleo3f`, propiedad de `empleo3f`, modo `0700`; la base `empleo.sqlite` tiene modo `0600` y usa WAL. |
| Entorno | `/etc/empleo3f/portal.env`, propiedad de root, modo `0600`, define `NODE_ENV`, `HOSTNAME`, `PORT`, `APP_BASE_URL`, `EMPLEO_DATA_DIR`, credenciales administrativas, `BETTER_AUTH_SECRET` y transporte de correo. |
| Asistente | `/etc/empleo3f/gemini.env`, propiedad de root, modo `0600`, inyecta la clave dedicada al servicio web mediante `EnvironmentFile=`. |

Para rotar un secreto, generá uno propio del portal y reemplazá el archivo correspondiente por el canal SSH restringido, conservando propietario y permisos. La contraseña administrativa inicial se generó con 32 bytes aleatorios. Actualizá la copia privada del operador mediante un gestor de secretos o archivo de modo `0600`. Evitá registrar valores en Git, el historial de comandos o salidas de diagnóstico. Después de una rotación, reiniciá los servicios que consumen ese archivo y verificá el acceso sin mostrar la credencial.

Usá `systemctl cat empleo3f-web empleo3f-mail` para comprobar las unidades instaladas, y `journalctl -u empleo3f-web -u empleo3f-mail --since '15 minutes ago'` para revisar errores recientes desde una sesión privada. Una modificación de las unidades requiere `systemctl daemon-reload`. Los servicios se habilitan con `systemctl enable --now empleo3f-web empleo3f-mail`.

La configuración privada es independiente del archivo de distribución. Para diagnosticar una unidad, compartí únicamente el nombre de la variable ausente, la ruta o el código del error. Las salidas completas de entorno, las URL de confirmación y las cabeceras del proxy pueden contener credenciales.

[Volver al índice de operación](../despliegue.md)

Better Auth necesita `BETTER_AUTH_SECRET` con al menos 32 caracteres y `APP_BASE_URL` con el origen público HTTPS. Antes de activar la primera release con Better Auth, conservá los valores de `ADMIN_USERNAME` y `ADMIN_PASSWORD` para crear la cuenta inicial en el primer inicio de sesión. La contraseña se guarda hasheada en la base y la importación se registra una sola vez. Las personas con una sesión previa deben volver a ingresar. Los registros de ofertas, postulaciones, correo e historial se conservan.
