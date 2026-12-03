# Conectar un cliente MCP a Empleo 3F

El portal ofrece guías de uso, fichas de ofertas publicadas y procedimientos para el equipo mediante Streamable HTTP. Para este despliegue se fijó el SDK oficial de TypeScript `@modelcontextprotocol/server` 2.4.0. Implementa la revisión vigente `2026-07-28` y admite la negociación anterior `2025-11-25`. [Versiones de la especificación](https://modelcontextprotocol.io/specification/versioning) · [SDK de TypeScript](https://ts.sdk.modelcontextprotocol.io/v2/)

1. En Administración → Perfil, emití un token para tu integración, elegí el alcance y copiá el valor al crearlo. Guardalo en el gestor de secretos del cliente.
2. Configurá una conexión Streamable HTTP con la URL absoluta `/api/mcp` de tu portal. Agregá la cabecera `Authorization: Bearer <TOKEN>`. El token se comprueba en cada solicitud. Podés revocarlo desde el perfil.
3. Con la revisión vigente, usá `server/discover`, seguido de `tools/list` o `resources/list`. Un cliente de la revisión anterior comienza con `initialize`. Las peticiones usan JSON-RPC y el cliente debe aceptar tanto JSON como eventos SSE.
4. Para probar la conexión, llamá a `list_offers` con `{"status":"open","limit":3}`. Podés filtrar por texto y continuar la consulta usando el desplazamiento devuelto. `get_offer` entrega la ficha a partir de una referencia publicada.

## Descubrir el contrato

El recurso `empleo3f://portal/mcp/guia` contiene las instrucciones de conexión. El endpoint público `GET /api/mcp/docs` ofrece el contrato y ejemplos sin requerir credenciales. La lista incluye los esquemas, el alcance necesario de cada herramienta y las URI disponibles. El catálogo público describe las operaciones con ejemplos ficticios. La ejecución usa una credencial vigente y el protocolo enumera las herramientas de su alcance. Para validar una copia local, enviá el valor de `ETag` en `If-None-Match`. El servidor responde 304 si el contrato sigue vigente. [Contrato del portal de demostración](https://empleo3f.vacainteligente.com/api/mcp/docs)

Cada publicación del software puede incorporar herramientas o actualizar guías. Repetí el descubrimiento después de un despliegue. Las consultas al catálogo reflejan el estado de publicación en SQLite al atender cada solicitud. El alcance **Lectura** permite consultar guías y ofertas públicas. **Administración** también habilita las herramientas del panel y requiere que la cuenta conserve el rol administrativo. Las credenciales emitidas antes de la incorporación de los alcances son de lectura. El registro de uso de la credencial se actualiza al autenticarla.

## Diagnóstico

- **401**. Revisá la vigencia del token y la cabecera Bearer.
- **403**. Una solicitud desde navegador debe llevar el origen autorizado del portal.
- **400 o 406**. Compará las cabeceras, la revisión y el mensaje con los ejemplos del contrato.
- **Error de herramienta**. Si la oferta perdió su estado de publicación, volvé a consultar el listado antes de leer la ficha.

## Consultar las herramientas

La [referencia del contrato MCP](integraciones/mcp-referencia.md) describe qué leer con cada herramienta, cómo usar la paginación y cómo rotar las credenciales.
