# Acceder al panel, consultar sesiones y administrar integraciones

## Ingresar al panel

En `/admin/login`, ingresá tu dirección `@tresdefebrero.gob.ar` y elegí **Recibir código**. Abrí el correo e ingresá los seis dígitos dentro de los cinco minutos. Si necesitás otro código, elegí **Reenviar código** y usá el último que recibas. **Cambiar correo** permite corregir la dirección. Si ya tenés credenciales administrativas, también podés elegir **Ingresar con usuario y contraseña**.

La primera verificación de una casilla municipal nueva crea una cuenta con rol administrador. Si la cuenta ya existe, se respetan su rol y su estado de bloqueo. Si una cuenta administrativa tenía una dirección municipal sin verificar, al verificarla por primera vez con un código Better Auth revoca sus sesiones anteriores y elimina su contraseña anterior. Podés volver a ingresar con un código.

## Consultar sesiones

Elegí tu nombre al pie del menú y abrí **Mi perfil**. La tabla de sesiones identifica tu navegador actual y las demás sesiones activas de tu cuenta. Compará inicio, última actividad y vencimiento usando el horario de Buenos Aires. **Cerrar sesión** termina la sesión del navegador que estás usando.

## Conectar un cliente MCP

1. En **Integraciones MCP**, asignale un nombre al cliente. Elegí **Lectura** para guías y ofertas públicas o **Administración** para operaciones del panel y creá la credencial.
2. Copiá el token cuando aparezca y guardalo en la configuración privada del cliente. La dirección es la URL HTTPS de esta instalación seguida de `/api/mcp`. El cliente envía el token en la cabecera `Authorization` con el esquema `Bearer`.
3. Consultá `GET /api/mcp/docs` para descubrir las funciones disponibles. El cliente descubre las herramientas habilitadas para su permiso. Administración también exige que la cuenta titular conserve el rol administrativo.
4. Para rotar la credencial, creá otra, actualizá el cliente, probá la conexión y revocá la anterior. Para retirar acceso a un cliente que ya no se usa, revocá su token. La siguiente consulta con ese token se rechazará.

Las credenciales MCP y las sesiones del navegador se administran por separado. La tabla de integraciones indica creación, vencimiento y último uso de cada token.

[Guía técnica MCP](../mcp.md) · [Resumen y conocimiento](resumen.md) · [Índice funcional](../funcionalidad.md)
