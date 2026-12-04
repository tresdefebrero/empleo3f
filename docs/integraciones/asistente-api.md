# API del asistente

`GET /api/asistente` verifica la disponibilidad y devuelve `ready`, `handoff` y `retryAfterMs`. Las respuestas HTTP usan `Cache-Control: private, no-store`.

`POST /api/asistente` recibe JSON. `question` debe contener entre 1 y 450 caracteres útiles. `prior` es opcional y admite hasta tres turnos del mismo chat, cada uno con una pregunta y hasta cuatro referencias de ofertas. El servidor valida el esquema y conserva las posiciones de las referencias que dejaron de estar disponibles.

```json
{
  "question": "¿Y la segunda?",
  "prior": [
    {
      "question": "¿Hay ofertas en Caseros?",
      "offerIds": ["1513", "1512"]
    }
  ]
}
```

| Código | Comportamiento |
| --- | --- |
| `200` | Incluye el estado de disponibilidad, `answer.text`, enlaces en `answer.links` y, cuando corresponde, valores copiables en `answer.copies`. |
| `400` | Pregunta vacía, demasiado extensa o contexto inválido. |
| `429` | Cuota temporal agotada. Incluye `Retry-After` en segundos y `retryAfterMs` en el cuerpo. El cliente puede volver a intentar cuando venza la espera. |

Las preguntas sugeridas se reconocen por su texto normalizado. Usá el catálogo público para comprobar referencias antes de mostrar enlaces o interpretar seguimientos.

El cliente del portal envía `Accept: application/x-ndjson`. La respuesta transmite un evento `working`, fragmentos `text` con un campo `delta` y un evento `reply` con los enlaces y el estado final. Si falla el procesamiento después del primer evento, recibe `error`. Para recibir el objeto completo en JSON, omití esa cabecera.

[Comportamiento del asistente](asistente.md)
