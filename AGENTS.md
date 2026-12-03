# Empleo 3F

- Trabajá en el worktree activo y preservá los cambios ajenos. Empezá por la ruta o el símbolo solicitado y seguí sólo sus importaciones relevantes. Aplicá el mismo alcance a los subagentes. Excluí dependencias, compilados, cachés, datos privados y otros worktrees.
- Para la web pública, empezá en `src/app/[locale]/`; para el panel, en `src/app/admin/`. La UI compartida está en `src/components/`, los modelos en `src/lib/` y los servicios en `src/services/`. Si cambia un recorrido administrativo, actualizá `src/lib/admin-guides.ts`.
- Reutilizá los controles existentes y mantené los componentes pequeños. Escribí en español de Argentina. Conservá los permisos de acceso y las condiciones originales de las ofertas. Usá datos ficticios para ejemplos.
- Sólo cuando el usuario pida explícitamente `release` para la entrega actual, ejecutá pruebas, typecheck, lint, build, revisiones de código o comprobaciones visuales; reservá también para ese pedido las etiquetas, publicaciones y despliegues. Un pedido explícito de integrar cambios en el repositorio permite el push sin activar una release. Terminar un cambio o contar con una aprobación anterior no activa una entrega. En trabajo ordinario, limitate a las lecturas y ediciones necesarias. Usá el [índice de documentación](docs/README.md) para encontrar la guía específica.

<!-- BEGIN:nextjs-agent-rules -->
Ante una duda concreta de Next.js, consultá sólo la guía correspondiente a la versión instalada.
<!-- END:nextjs-agent-rules -->
<!-- BEGIN:nextjs-agent-upgrade -->
Las sugerencias de actualización de Next.js requieren un pedido de actualización del usuario.
<!-- END:nextjs-agent-upgrade -->
