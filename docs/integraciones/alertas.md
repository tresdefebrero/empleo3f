# Alertas y suscripciones

1. La persona ingresa un correo y elige todas las categorías o una selección.
2. Recibe un mensaje con un enlace para confirmar. Al abrirlo debe pulsar el botón de confirmación. El enlace vence a las 24 horas.
3. El sistema considera las ofertas nuevas y abiertas que coinciden con sus categorías confirmadas. Si ninguna coincide, omite ese envío.
4. Cada boletín incluye un enlace de baja individual. La página de baja requiere confirmación antes de cambiar la suscripción.

En **Administración → Suscripciones**, el equipo consulta suscriptores y categorías. En **Configuración**, elige la frecuencia global. La edición diaria se programa a las 9 y la semanal los lunes a las 9, hora de Buenos Aires.

El trabajador de correo y la web comparten `EMPLEO_DATA_DIR`. La cola registra los envíos y reintenta entregas fallidas. La configuración de remitente y transporte está en la [guía de operación](../despliegue.md). Para ensayar altas y bajas con datos ficticios, usá el [entorno de desarrollo](../desarrollo/guia-local.md).
