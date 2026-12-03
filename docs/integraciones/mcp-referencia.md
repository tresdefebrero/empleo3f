# Referencia del MCP de Empleo 3F

Usá `/api/mcp` para las solicitudes MCP y `GET /api/mcp/docs` para descargar el contrato con sus esquemas. La lista de herramientas y plantillas también está disponible por el protocolo. Consultá el contrato de la instalación a la que te conectás para conocer su versión.

| Herramienta | Cuándo usarla | Entrada |
| --- | --- | --- |
| `mcp_guide` | Leer las instrucciones de conexión y diagnóstico desde el cliente | Sin parámetros |
| `portal_guide` | Consultar guía pública, FAQ y glosario | Sin parámetros |
| `list_offers` | Buscar fichas publicadas por puesto, localidad, referencia o estado | `query`, `status`, `offset` y `limit` opcionales |
| `get_offer` | Leer una ficha publicada después de elegirla en el listado | `id` de la oferta |
| `list_admin_guides` | Obtener el índice de guías del personal | Sin parámetros |
| `get_admin_guide` | Leer los pasos de una guía | `id` de la guía |

La búsqueda permite `open`, `closed` y `unverified`. Usá `nextOffset` como `offset` en la siguiente llamada. Un valor nulo indica la última página. Las ofertas archivadas o retiradas de publicación dejan de estar disponibles. La credencial permite lectura de fichas públicas y guías administrativas.

## Gestionar credenciales

1. Abrí **Administración → Mi perfil → Integraciones MCP** y creá una credencial por cliente.
2. Guardá el token cuando se muestra. Dura 90 días y se comprueba en cada solicitud.
3. Para reemplazarlo, creá otro token, probá la nueva conexión y revocá el anterior.
4. Si recibís `401`, revisá la vigencia y el encabezado Bearer. Si recibís `403` desde un navegador, revisá el origen permitido de la instalación.

[Instrucciones de conexión](../mcp.md) · [Contrato de la demo](https://empleo3f.vacainteligente.com/api/mcp/docs)
