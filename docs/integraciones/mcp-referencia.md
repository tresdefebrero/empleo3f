# Referencia del MCP de Empleo 3F

Usá `/api/mcp` para las solicitudes MCP y `GET /api/mcp/docs` para descargar el contrato, con los esquemas y el alcance de cada herramienta. El contrato de la instalación indica las operaciones disponibles para su versión.

## Lectura

| Herramienta | Cuándo usarla | Entrada |
| --- | --- | --- |
| `mcp_guide` | Leer las instrucciones de conexión y diagnóstico desde el cliente | Sin parámetros |
| `portal_guide` | Consultar guía pública, FAQ y glosario | Sin parámetros |
| `list_offers` | Buscar fichas publicadas por puesto, localidad, referencia o estado | `query`, `status`, `offset` y `limit` opcionales |
| `get_offer` | Leer una ficha publicada después de elegirla en el listado | `id` de la oferta |
| `list_admin_guides` | Obtener el índice de guías del personal | Sin parámetros |
| `get_admin_guide` | Leer los pasos de una guía | `id` de la guía |

La búsqueda de ofertas permite `open`, `closed` y `unverified`. Usá `nextOffset` como `offset` en la siguiente llamada. Un valor nulo indica la última página. Las ofertas archivadas o retiradas de publicación dejan de estar disponibles.

## Administración

Cada herramienta de esta sección requiere una credencial activa con alcance Administración y comprueba que su cuenta titular conserve el rol administrativo. Los cambios se registran en el historial con esa cuenta.

| Módulo | Herramientas |
| --- | --- |
| Resumen | `admin_get_dashboard` |
| Ofertas | `admin_list_offers`, `admin_get_offer`, `admin_create_offer`, `admin_update_offer`, `admin_set_offer_publication`, `admin_delete_offer`, `admin_batch_offers` |
| Postulaciones | `admin_search_applications`, `admin_list_offer_applications`, `admin_get_application`, `admin_dismiss_application`, `admin_review_application` |
| CV e informes | `admin_download_application_cv`, `admin_get_application_pdf`, `admin_get_offer_applications_pdf`, `admin_email_application` |
| Propuestas | `admin_list_proposals`, `admin_get_proposal`, `admin_review_proposal`, `admin_batch_proposals`, `admin_promote_proposal` |
| Suscripciones | `admin_list_subscriptions`, `admin_get_newsletter_frequency`, `admin_set_newsletter_frequency` |
| Historial | `admin_list_audit_history`, `admin_get_audit_entry` |
| Credenciales propias | `admin_list_mcp_credentials`, `admin_revoke_mcp_credential` |

- Pasá la `revision` vigente de una oferta al editarla, cambiar su publicación o eliminarla. Cada entrada del lote de ofertas incluye también su revisión. Si hay un conflicto, volvé a consultar el registro.
- Usá `admin_batch_offers` con una sola entrada si necesitás cambiar únicamente el estado de la convocatoria. Las acciones son `open`, `close` y `unverified`.
- Los lotes admiten hasta 100 registros y devuelven cuántos cambiaron y cuántos se omitieron. La eliminación de una oferta, la revocación de una credencial y las decisiones definitivas sobre propuestas requieren `confirm: true`.
- Las inscripciones en Mi Primer Empleo aparecen en `admin_list_proposals` con `kind: "primer-empleo"` después de que la empresa confirma su correo. Usá `admin_get_proposal` para consultar sus datos privados y `admin_review_proposal` para registrar la decisión. La aprobación conserva la inscripción en el panel.
- `admin_promote_proposal` publica una oferta abierta a partir de una propuesta de empleo aprobada. Pasá el `id` de la propuesta y `confirm: true`. Podés enviar un objeto `offer` con los datos editados. La respuesta devuelve el `offerId`, que también queda disponible en `admin_get_proposal`.
- Descargá el CV con `admin_download_application_cv` antes de marcar la candidatura como revisada. La descarga queda registrada para esa credencial y los informes PDF se devuelven como recursos embebidos.
- `admin_get_application` devuelve `shareUrl` para abrir la postulación en el panel con una sesión administrativa. Si se eliminó la oferta, devuelve un valor nulo en ese campo.
- `admin_email_application` requiere un destinatario confirmado con `confirm: true` y un UUID en `requestId`. Reutilizá ese UUID al reintentar el mismo envío.
- La emisión de credenciales, el inicio y cierre de sesión del navegador y la gestión de roles se realizan desde los flujos de cuenta del servidor. Las herramientas de credenciales sólo operan sobre las conexiones de la cuenta autenticada.

Las listas aceptan las columnas de orden del panel en `orden` y la dirección `asc` o `desc` en `dir`.

| Herramienta | Columnas de orden |
| --- | --- |
| `admin_list_offers` | `puesto`, `ubicacion`, `estado`, `publicacion`, `postulaciones` |
| `admin_search_applications` | `postulante`, `oferta`, `contacto`, `fecha`, `revision` |
| `admin_list_offer_applications` | `postulante`, `contacto`, `fecha`, `estado` |
| `admin_list_proposals` | `propuesta`, `tipo`, `fecha` |
| `admin_list_subscriptions` | `correo`, `estado`, `activos`, `pendientes` |
| `admin_list_audit_history` | `fecha`, `usuario`, `accion`, `filas` |

## Gestionar credenciales

1. Abrí **Administración → Mi perfil → Integraciones MCP** y creá una credencial por cliente. Elegí **Lectura** para consultas de guías y ofertas públicas o **Administración** para acceder a los registros y operaciones del panel.
2. Guardá el token cuando se muestra. Dura 90 días y se comprueba en cada solicitud. Las credenciales previas siguen con alcance Lectura.
3. Para reemplazarlo, creá otro token, probá la nueva conexión y revocá el anterior.
4. Si recibís `401`, revisá la vigencia, el rol y el encabezado Bearer. Si recibís `403` desde un navegador, revisá el origen permitido de la instalación.

[Instrucciones de conexión](../mcp.md) · [Contrato de la demo](https://empleo3f.vacainteligente.com/api/mcp/docs)
