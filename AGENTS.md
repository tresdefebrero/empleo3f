# Empleo 3F

- Trabajá en el worktree activo y preservá los cambios ajenos. Empezá por la ruta o el símbolo solicitado y seguí sólo sus importaciones relevantes. Aplicá el mismo alcance a los subagentes. Excluí dependencias, compilados, cachés, datos privados y otros worktrees.
- Reutilizá los controles existentes y mantené los componentes pequeños. Escribí en español de Argentina. Conservá los permisos de acceso y las condiciones originales de las ofertas. Usá datos ficticios para ejemplos.
- Sólo cuando el usuario pida explícitamente `release` para la entrega actual, ejecutá pruebas, typecheck, lint, build, revisiones de código o comprobaciones visuales; reservá también para ese pedido las etiquetas, publicaciones y despliegues. Un pedido explícito de integrar cambios en el repositorio permite el push sin activar una release. Terminar un cambio o contar con una aprobación anterior no activa una entrega. En trabajo ordinario, limitate a las lecturas y ediciones necesarias. Usá el [índice de documentación](docs/README.md) para encontrar la guía específica.

## Estructura modular

- Usá Next.js App Router, TypeScript, Tailwind y next-intl. Ubicá la web pública en `src/app/[locale]/`, el panel en `src/app/admin/` y las entradas HTTP en `src/app/api/`. Mantené cerca de cada ruta la UI que sólo usa ese recorrido. Si cambia un recorrido administrativo, actualizá su guía en los mensajes de `adminKnowledge` y conservá su enlace en `src/constants/admin/knowledge.ts`.
- Conservá `es` como único idioma y predeterminado, con `localePrefix: "as-needed"` para que las URLs públicas canónicas no lleven `/es`. Para enlaces y navegación interna del portal público, usá las exportaciones de `src/i18n/navigation.ts`. Conservá las rutas existentes y sus fragmentos y parámetros.
- Definí los textos de interfaz pública, los mensajes de formularios y los metadatos en `src/messages/`. Resolvé cada mensaje con next-intl y reutilizá el mismo título en SEO, las migas y el encabezado cuando corresponda. Conservá las rutas y los valores enviados por los formularios como identificadores estables.
- Poné los controles genéricos en `src/components/ui/` y agrupá por funcionalidad las secciones compartidas. Reutilizá los componentes y sus variantes. Para una acción principal o secundaria, usá la variante correspondiente de `Button` y reservá `custom` para controles con una presentación especializada. Los controles compartidos forman el kit reutilizable pedido por el cliente y se conservan para futuros usos. Si incorporás Motion para una interacción, respetá la preferencia de movimiento reducido y reutilizá las transiciones compartidas.
- Usá `Heading`, `Paragraph` y `Link` para la tipografía y los enlaces de la web. Reutilizá `Form`, `Label` y `Card` en los formularios y las superficies de contenido. Mantené el nivel semántico de cada encabezado. Importá los íconos SVG desde `src/assets/icons/`, las ilustraciones desde `src/assets/illustrations/` y las animaciones compartidas desde `src/assets/animations/`.
- Los tipos de TypeScript describen contratos de compilación. Validá las entradas externas en tiempo de ejecución con esquemas Zod e inferí el tipo del esquema cuando representen el mismo contrato. Conservá cerca de su dominio los tipos y esquemas de un solo recorrido. El esquema de Drizzle describe la persistencia.
- Usá `src/lib/` para módulos reutilizables con una responsabilidad definida, como configuración, SEO o acceso a datos. Reservá `src/utils/` para helpers pequeños y sin estado. Agrupá en `src/services/` la lógica de negocio y las integraciones. Creá directorios cuando tengan módulos concretos.
- Agrupá en `src/constants/` los valores estáticos de cada dominio, como límites, estados, rutas, opciones y estilos compartidos. Usá importaciones por módulo. Conservá los esquemas, el estado mutable y las directivas de Next.js en sus módulos correspondientes.
- Guardá en `src/content/` el contenido estático y los datos iniciales. Los registros operativos viven en SQLite y los mensajes de traducción en `src/messages/`. Cuando trabajes en un catálogo que tenga `services`, `relatedServiceSlugs`, `serviceDetails`, `serviceFaqs` y `serviceIncidents`, mantené sincronizadas sus referencias por slug. Conservá los cinco servicios destacados como selección editorial del catálogo enlazado más amplio y mantené las URLs existentes.

<!-- BEGIN:nextjs-agent-rules -->
Ante una duda concreta de Next.js, consultá sólo la guía correspondiente a la versión instalada.
<!-- END:nextjs-agent-rules -->
<!-- BEGIN:nextjs-agent-upgrade -->
Las sugerencias de actualización de Next.js requieren un pedido de actualización del usuario.
<!-- END:nextjs-agent-upgrade -->
