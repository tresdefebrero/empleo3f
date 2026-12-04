# Asistente de empleo

El asistente está disponible en la burbuja del portal y en `/asistente`. Ayuda a explorar ofertas, interpretar fichas y orientarse en el sitio. Enter envía y Mayús + Enter agrega una línea. Las sugerencias están en «Otras preguntas» y siguen habilitadas durante una espera.

## Cómo se responde una consulta

1. Los saludos, las correcciones simples y las sugerencias principales tienen respuestas directas del sitio.
2. Para las consultas libres, el servidor arma una solicitud a Gemini con la pregunta, los últimos turnos pertinentes y datos públicos del portal. Incluye títulos de ofertas y extractos de las fichas más relevantes. El modelo redacta una respuesta y cita las fuentes disponibles.
3. El servidor valida las citas y construye los enlaces. Un texto con referencias inválidas o sin evidencia se descarta. Si falta la clave o el proveedor falla, se usa la orientación local.
4. El chat puede interpretar «¿y en Caseros?» o «la segunda» usando lo que la persona venía consultando. El historial permanece en la memoria de la página. Las consultas con señales de datos personales se procesan localmente.

## Configuración y costo

`GEMINI_API_KEY` se define en el servidor. `GEMINI_MODEL` permite cambiar el modelo y por defecto usa `gemini-3.5-flash-lite`. No agregues la clave a variables públicas de Next.js ni la compartas en capturas.

Las consultas libres se procesan con el catálogo y el contexto actuales. El servidor envía el estado de preparación al recibir la pregunta y transmite el texto validado y los enlaces cuando están listos. La interfaz revela el texto progresivamente y respeta la preferencia de movimiento reducido.

La API pública limita repeticiones por cliente para proteger el servicio. El chat admite 20 consultas por minuto por cliente, con capacidad compartida de 120 por minuto.

## Dónde cambiar el comportamiento

- `src/services/assistant/assistant.ts` elige la respuesta directa o reúne contexto para el proveedor.
- `src/services/assistant/gemini-answer.ts` reúne las fuentes y valida la salida del modelo.
- `src/services/assistant/conversation-intent.ts` conserva respuestas rápidas y seguimiento local.
- `src/components/assistant/Assistant.tsx` muestra el historial de la conversación y el estado de preparación.

[API del asistente](asistente-api.md) · [Desarrollo local](../desarrollo/guia-local.md)
