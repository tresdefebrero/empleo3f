# Worker de correo y Postfix

La configuración activa usa `MAIL_TRANSPORT=sendmail` y `MAIL_FROM=empleo3f@smtp.vacainteligente.com`. El generador añade el nombre visible «Empleo 3F». En este host compartido, `authorized_submit_users` permite a root y al usuario Unix `empleo3f`. La política de remitente de sobre usa `hash:/etc/postfix/empleo3f-local-senders, static:*`. La tabla asigna al usuario del portal su única dirección autorizada y conserva el comportamiento anterior de root.

Los códigos de acceso, las confirmaciones, los boletines y las fichas de postulación se generan con la misma plantilla municipal en HTML y texto. El logo se carga desde la URL pública del portal. El pie informa dirección, horario y canales de la Oficina de Empleo.

El worker recibe el grupo suplementario `postdrop` y acceso de escritura a la base privada y a `/var/spool/postfix/maildrop`. Al modificar la tabla de remitentes, guardá la configuración previa y verificá que las reglas existentes de otros servicios se preserven. Reconstruí el mapa con `postmap hash:/etc/postfix/empleo3f-local-senders`, validá el resultado con `postmap -q empleo3f hash:/etc/postfix/empleo3f-local-senders` y aplicá `postfix check && postfix reload`.

Para un ejemplo solicitado, ejecutá una sola vez `npm run mail:newsletter-example -- DIRECCION_AUTORIZADA` desde la revisión activa con el usuario, los grupos y el `EnvironmentFile` del worker. Puede usarse una unidad transitoria de systemd con esas propiedades. El ejemplo toma hasta tres ofertas abiertas y utiliza el diseño del boletín vigente. Registrá el identificador impreso por el comando. En `/var/log/mail.log`, buscá ese `message-id`; luego buscá el identificador de cola de Postfix para ese destinatario. `status=sent` junto con la aceptación SMTP del servidor remoto confirma la entrega al servidor de destino. Si continúa en cola, seguí ese mismo identificador con `postqueue`; para un rechazo revisá el diagnóstico antes de iniciar otro envío. La ubicación final en la bandeja del destinatario sólo la puede verificar el receptor.

[Volver al índice de operación](../despliegue.md)
