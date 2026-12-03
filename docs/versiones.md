# Versiones y publicación

Empleo 3F usa versionado semántico. El número `X.Y.Z` figura en el paquete y en el historial de cambios. Una etiqueta anotada `vX.Y.Z` identifica el commit exacto publicado.

## Elegir la versión y la rama

| Cambio | Versión | Rama de trabajo |
| --- | --- | --- |
| Funcionalidad compatible | Sube `Y` y vuelve `Z` a cero | `feature/descripcion-breve` |
| Corrección compatible | Sube `Z` | `fix/descripcion-breve` |
| Corrección urgente de una versión en producción | Normalmente sube `Z` | `hotfix/descripcion-breve` |
| Ruptura de un contrato público estable | Sube `X` y vuelve `Y.Z` a cero | `feature/descripcion-breve` |

Durante la serie `0.y.z`, agrupá los cambios incompatibles en una versión menor y explicá la migración. Una versión `1.0.0` declara estable el contrato público. Tomá como contratos las rutas y los formatos que consumen otras integraciones; registrá también cualquier cambio que exija migrar datos o reconfigurar una instalación.

Empezá las ramas habituales desde `main` actualizado en un worktree de este repositorio. Para un hotfix, partí de la etiqueta efectivamente desplegada si difiere de `main`. Incorporá la corrección a `main` para conservarla en la próxima entrega.

## Integrar cambios sin release

Cuando el usuario autoriza incorporar una rama a `main`, integrá únicamente los cambios indicados. Si además pide subirlos al remoto, usá un push normal a `main`. Una integración local y su push admiten autorización individual. Si el remoto diverge, conservá ambos historiales y resolvé la divergencia antes de subir.

Los cambios integrados quedan disponibles para preparar una entrega posterior. El último tag y la revisión activa del servidor siguen identificando lo publicado. Reservá pruebas, typecheck, lint, revisión de código, comprobaciones visuales, build, etiquetado, publicación en GitHub Releases y despliegue para un pedido explícito de `release` de los cambios actuales. Una autorización anterior corresponde sólo a la operación que indicaba.

## Preparar una entrega

Ante un pedido explícito de `release`, determiná el SHA que se entregará y comparalo con la última etiqueta publicada. `main` puede incluir varias integraciones posteriores a esa etiqueta. Para la instalación y el retorno a una versión previa, seguí la [guía de operación](despliegue.md).

1. Revisá las etiquetas con `git tag --list 'v*' --sort=-version:refname` y `git ls-remote --tags origin`. Compará los cambios con la última versión publicada. La primera entrega etiquetada es `v0.2.0`.
2. Actualizá la versión raíz de `package.json`, la versión superior y la del paquete raíz en `package-lock.json`. Agregá al [historial de cambios](../CHANGELOG.md) una entrada fechada con las novedades para usuarios y operadores.
3. En un checkout limpio con la versión de Node indicada en el paquete, ejecutá `npm ci`, `npm run typecheck`, `npm test` y `npm run build`. Probá el flujo que cambió con datos sintéticos. Si hay una migración SQLite, verificá que conserve registros de una versión anterior y que pueda reiniciarse. Para una instalación con datos reales, prepará una copia de seguridad recuperable antes de migrar.
4. Revisá la diferencia que se va a publicar. Mantené privados CV, postulaciones, direcciones de correo, credenciales, tokens, bases SQLite y copias de seguridad. El archivo `.env.example` admite nombres de variables y valores de ejemplo.
5. Integrá el commit verificado y comprobá su identificador. En esta release, creá la etiqueta anotada apuntando a ese commit. Para la entrega inicial, el comando es `git tag -a v0.2.0 <commit-verificado> -m "Empleo 3F 0.2.0"`. Publicá la referencia exacta con `git push origin refs/tags/v0.2.0` y verificála con `git ls-remote --tags origin 'refs/tags/v0.2.0*'`.

Una etiqueta publicada es permanente. Ante un problema, prepará una versión de corrección desde la revisión afectada. El despliegue sigue el procedimiento del entorno.


## Estructura de una release en GitHub

Publicá desde la etiqueta verificada con el título `Empleo 3F X.Y.Z`. En las notas resumí las novedades, correcciones y cambios operativos que correspondan a esa versión. Si hay pasos de migración o reversión, vinculá la sección pertinente de la [guía de despliegue](despliegue.md). Usá la entrada de la versión en el [changelog](../CHANGELOG.md) como fuente de las notas. GitHub adjunta automáticamente el código fuente de la etiqueta. Los datos del servidor permanecen en su volumen privado.

Con GitHub CLI podés publicar con `gh release create vX.Y.Z --verify-tag --title "Empleo 3F X.Y.Z" --notes-file <archivo-de-notas>` y verificar el resultado con `gh release view vX.Y.Z`. Para consultar el código de una entrega anterior, abrí su etiqueta.
