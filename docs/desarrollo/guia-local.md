# Levantar Empleo 3F en tu máquina

Esta guía deja el portal disponible en `http://localhost:3413`, con un panel administrativo propio, una base de datos en el worktree y una casilla simulada para seguir los recorridos que incluyen correo. Necesitás Node.js 22.16 o superior y npm. Ejecutá los comandos desde la raíz del worktree del portal. [Scripts y versiones](../../package.json)

## Preparar el entorno

1. Instalá las dependencias con `npm ci`. El comando usa las versiones fijadas en `package-lock.json`.
2. Si todavía no existe `.env.local`, crealo con `cp -n .env.example .env.local`. Editá ese archivo en tu máquina. Next.js lo carga para la web y los scripts de correo y de carga local lo leen al arrancar.
3. Configurá `ADMIN_USERNAME` y una contraseña local aleatoria de al menos 16 caracteres en `ADMIN_PASSWORD`. Configurá también un `BETTER_AUTH_SECRET` independiente de al menos 32 caracteres. Podés generarlo con `openssl rand -hex 32`. Usá credenciales independientes de cualquier instalación compartida. Conservá el archivo fuera de Git. [Plantilla de entorno](../../.env.example)

| Variable | Valor para este recorrido | Para qué se usa |
| --- | --- | --- |
| `BETTER_AUTH_SECRET` | Sin valor predeterminado | Firma las sesiones de Better Auth. Conservá el valor privado y estable entre reinicios. |
| `APP_BASE_URL` | `http://localhost:3413` | Origen de los enlaces absolutos, incluidos los que aparecen en los correos. Si cambiás el puerto del servidor, cambiá también esta URL. |
| `EMPLEO_DATA_DIR` | `.data` | Directorio privado de SQLite. La ruta relativa se resuelve desde el directorio de trabajo del proceso. |
| `MAIL_TRANSPORT` | `local` | Guarda los mensajes de desarrollo en la tabla de correo local de SQLite. |
| `MAIL_FROM`, `RESEND_API_KEY` | Vacíos | Los transportes de entrega externa tienen su propia configuración. |
| `GEMINI_API_KEY`, `GEMINI_MODEL` | Clave opcional y modelo de la plantilla | La clave habilita consultas al proveedor de IA. El catálogo y las guías públicas pueden usarse con la clave vacía. |
| `ADMIN_SESSION_PROXY_SECRET` | Vacío en localhost | Se usa cuando un proxy de confianza identifica el origen de la sesión. La instalación con proxy se describe en la [guía operativa](../despliegue.md). |

## Preparar la base y abrir el panel

```sh
npm run db:migrate
npm run db:seed
npm run dev -- --hostname localhost --port 3413
```

Si tu `.data/empleo.sqlite` viene del arranque anterior a Drizzle, configurá `EMPLEO_DATA_DIR=.data/drizzle` en `.env.local` antes del primer comando. La base anterior queda disponible en su ruta original. `db:migrate` aplica los cambios pendientes y `db:seed` importa el catálogo una vez. Abrí [Ofertas](http://localhost:3413/#ofertas) cuando inicie la web. [Migraciones](../../drizzle/) · [Catálogo inicial](../../src/data/offers/jobs.json)

Entrá a [Administración](http://localhost:3413/admin) con las credenciales de ese entorno. Para ubicar el código de una pantalla, consultá el [mapa de arquitectura](arquitectura.md).

## Agregar ofertas, postulaciones y propuestas ficticias

Después de preparar la base, ejecutá este comando en el mismo worktree.

```sh
npm run seed:local
```

La carga agrega 100 ofertas, 100 postulaciones vinculadas y 100 propuestas con distintos estados y fechas. Sus identificadores son estables: si repetís el comando, el recuento indica cuántas filas faltaban. Las postulaciones de ejemplo incluyen un PDF sintético. La carga conserva los registros existentes y no encola correos. [Implementación de la carga](../../scripts/seed-local.ts)

El script comprueba que el origen sea HTTP de loopback, que el transporte sea local y que el archivo SQLite esté dentro de la carpeta real `.data/` del worktree. Si falta el archivo, ejecutá primero `npm run db:migrate`.

## Seguir una confirmación por correo

1. Con `MAIL_TRANSPORT=local`, abrí [Alertas](http://localhost:3413/#suscripcion) e iniciá una suscripción con un destinatario ficticio, por ejemplo `persona@example.org`.
2. En otra terminal del mismo worktree, ejecutá `npm run mail:preview -- persona@example.org`. La vista previa procesa la cola local y muestra hasta los tres mensajes más recientes de esa dirección.
3. Abrí el enlace de confirmación mostrado en tu terminal. El origen debe coincidir con tu servidor local. Estos enlaces permiten completar una acción: tratá la salida como privada y omitila de commits y capturas públicas. [Vista previa del buzón](../../scripts/preview-mail.ts)

Para mantener la cola en funcionamiento mientras recorrés la aplicación, ejecutá `npm run mail:worker` en otra terminal. También podés procesar una sola tanda con `npm run mail:worker -- --once`. La web, el worker y la vista previa deben usar el mismo `EMPLEO_DATA_DIR` y la misma configuración de transporte. Al terminar, detené los procesos iniciados por vos con Ctrl+C. [Alertas y suscripciones](../integraciones/alertas.md)

## Actualizar el catálogo de origen

La semilla y la procedencia se guardan en `src/data/offers/jobs.json` y `src/data/offers/sources.json`. El rastreador consulta el directorio público de la Oficina de Empleo y las páginas públicas de los formularios. Generá una copia de revisión fuera del árbol de Git.

```sh
catalog_check=$(mktemp -d)
python3 scripts/crawl-empleo3f.py --output "$catalog_check"
```

Compará los dos archivos generados con los de la semilla antes de incorporarlos. Si una URL conocida vuelve a exigir ingreso, el rastreador conserva su última ficha verificada. Una URL nueva o reemplazada queda como `unverified` hasta verificarla. Una fuente que confirma un cierre se registra como `closed`. `applicationFieldsComplete` indica si se pudieron observar todos los campos. Los canales generales de contacto se registran aparte de las ofertas.

El catálogo sólo incluye información de las fichas y sus fuentes. Conservá fuera de Git las respuestas, los datos de cuentas y los CV recibidos. Actualizar la semilla prepara instalaciones nuevas. Para modificar registros de una instalación activa, usá las operaciones del catálogo que preservan las postulaciones asociadas. [Semilla y fuentes](../../src/data/offers/) · [Rastreador](../../scripts/crawl-empleo3f.py)

Para preparar una entrega, consultá el [procedimiento de release](../versiones.md#preparar-una-entrega).
