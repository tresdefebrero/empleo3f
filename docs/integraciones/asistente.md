# Asistente de empleo

El asistente está disponible en la burbuja del portal y en `/asistente`. Ayuda a explorar ofertas, interpretar fichas y orientarse en el sitio. Enter envía y Mayús + Enter agrega una línea. Las sugerencias están en «Otras preguntas» y siguen habilitadas durante una espera.

## Cómo se responde una consulta

1. Las sugerencias y los saludos breves usan respuestas del sitio para evitar una espera innecesaria.
2. Para las consultas libres, el servidor arma una solicitud a Gemini con la pregunta, los últimos turnos pertinentes y datos públicos del portal. Incluye títulos de ofertas y extractos de las fichas más relevantes. El modelo redacta una respuesta y cita las fuentes disponibles.
3. El servidor valida las citas y construye los enlaces. Un texto con referencias inválidas o sin evidencia se descarta. Si falta la clave o el proveedor falla, se usa la orientación local.
4. El chat puede interpretar «¿y en Caseros?» o «la segunda» usando lo que la persona venía consultando. El historial permanece en la memoria de la página. Las consultas con señales de datos personales se procesan localmente.

## Configuración y costo

`GEMINI_API_KEY` se define en el servidor. `GEMINI_MODEL` permite cambiar el modelo y por defecto usa `gemini-3.5-flash-lite`. No agregues la clave a variables públicas de Next.js ni la compartas en capturas.

Las respuestas se reutilizan hasta 30 días. La clave de caché incorpora el modelo, la pregunta canónica, el catálogo y el contexto relevante. Las equivalencias se deducen sólo para frases completas conocidas. Se mantienen separados los cambios de puesto, localidad, horario, negación e idioma. Dos solicitudes simultáneas equivalentes pueden compartir la llamada al proveedor en el mismo proceso web. Si Gemini falla, la alternativa local se reutiliza hasta dos minutos.

Cada visitante puede hacer tres preguntas libres en una ventana móvil de 60 segundos. La cookie `empleo_consultas` identifica la sesión anónima. Al vencer el turno más antiguo, el chat vuelve a mostrar el campo de escritura. Durante la pausa ofrece sugerencias y el contacto de la Oficina.

## Dónde cambiar el comportamiento

- `src/services/assistant/assistant.ts` organiza cuota, flujo y caché.
- `src/services/assistant/gemini-answer.ts` reúne las fuentes y valida la salida del modelo.
- `src/services/assistant/question-cache.ts` define equivalencias conservadoras por idioma.
- `src/services/assistant/conversation-intent.ts` conserva respuestas rápidas y seguimiento local.
- `src/components/assistant/Assistant.tsx` controla el historial visible y el regreso del campo tras la pausa.

[API del asistente](asistente-api.md) · [Desarrollo local](../desarrollo/guia-local.md)
