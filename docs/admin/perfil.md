# Acceder al panel, consultar sesiones y administrar integraciones

## Ingresar al panel

En `/admin/login`, ingresá tu correo o el usuario de una cuenta administrativa. El portal indica cómo continuar.

- **Correo municipal.** Una dirección nueva del dominio exacto `tresdefebrero.gob.ar` recibe acceso administrativo al verificar su correo. Las cuentas existentes conservan su rol y se respetan los bloqueos.
- **Usuario administrativo.** Ingresá la contraseña de esa cuenta para acceder a la administración.
- **Otro correo.** Verificá tu casilla para ingresar a `/admin` en modo de solo lectura. Usá el menú para recorrer el resumen, las ofertas publicadas, las estadísticas por sección y las guías. Tu perfil muestra la cuenta con la que ingresaste. La gestión, las credenciales y los datos personales de terceros requieren acceso administrativo.

Cuando el portal te pida el código, usá los seis dígitos del último correo dentro de los cinco minutos. Al verificar por primera vez una casilla que tenía una contraseña y una dirección sin verificar, Better Auth revoca las sesiones anteriores y elimina esa contraseña.

## Consultar sesiones

Elegí tu nombre al pie del menú y abrí **Mi perfil**. La tabla de sesiones identifica tu navegador actual y las demás sesiones activas de tu cuenta. Compará inicio, última actividad y vencimiento usando el horario de Buenos Aires. **Cerrar sesión** termina la sesión del navegador que estás usando.

## Conectar un cliente MCP

1. En **Integraciones MCP**, asignale un nombre al cliente. Elegí **Lectura** para guías y ofertas públicas o **Administración** para operaciones del panel y creá la credencial.
2. Copiá el token cuando aparezca y guardalo en la configuración privada del cliente. La dirección es la URL HTTPS de esta instalación seguida de `/api/mcp`. El cliente envía el token en la cabecera `Authorization` con el esquema `Bearer`.
3. Consultá `GET /api/mcp/docs` para descubrir las funciones disponibles. El cliente descubre las herramientas habilitadas para su permiso. Administración también exige que la cuenta titular conserve el rol administrativo.
4. Para rotar la credencial, creá otra, actualizá el cliente, probá la conexión y revocá la anterior. Para retirar acceso a un cliente que ya no se usa, revocá su token. La siguiente consulta con ese token se rechazará.

Las credenciales MCP y las sesiones del navegador se administran por separado. La tabla de integraciones indica creación, vencimiento y último uso de cada token.

[Guía técnica MCP](../mcp.md) · [Resumen y conocimiento](resumen.md) · [Índice funcional](../funcionalidad.md)
