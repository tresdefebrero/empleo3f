# Componentes de interfaz

La revisión del código del portal y del panel encontró tres patrones repetidos. Los formularios definían por separado la apariencia de campos, casillas e interruptores. Los buscadores repetían el manejo del botón de limpieza y del foco. Las pantallas del panel aplicaban el espaciado a cada celda de tabla. El selector con autocompletado y el calendario ya compartían implementación.

| Necesidad | Componente | Uso en el sitio |
| --- | --- | --- |
| Mostrar encabezados | `Heading` | Indicá el nivel semántico con `as` y elegí la variante visual según el contexto. Las pantallas comparten títulos de página, secciones y encabezados de tarjetas. |
| Mostrar un párrafo | `Paragraph` | Usá las variantes para introducciones, texto auxiliar y errores. Podés extender el espaciado con `className` y conservar atributos como `role` y `aria-live`. |
| Navegar o abrir un recurso | `Link` | La navegación predeterminada usa next-intl. Usá `navigation="next"` para rutas del panel y `navigation="native"` para anclas, descargas, correo y enlaces externos. Las variantes `inline`, `primary` y `secondary` reutilizan los estilos municipales. |
| Ejecutar una acción | `Button` en `Controls.tsx` | Acciones principales y secundarias, controles compactos, botones de ícono y acciones con presentación propia. Indicá `type="button"` para acciones internas de un formulario. Los enlaces de navegación conservan su destino y semántica de enlace. |
| Etiquetar un campo o mostrar un estado | `Label` y `StatusLabel` | Las etiquetas de formulario mantienen la asociación con el campo y pueden mostrar su obligatoriedad. Los indicadores de estado comparten variantes para texto breve. |
| Mostrar contenido en una tarjeta | `Card` | Reutilizá los estilos de superficie, tarjeta elevada, tarjeta de formulario o panel. Elegí la semántica con `as` y el espaciado local con `className`. |
| Ingresar texto | `Input` y `Textarea` en `Controls.tsx` | El panel y el portal usan los controles con sus etiquetas, nombres, límites y atributos de validación. La variante redondeada se usa en propuestas. |
| Marcar opciones | `ChoiceInput` y `Switch` en `Controls.tsx` | Casillas para selección múltiple, radios para selección exclusiva e interruptores para opciones binarias. |
| Elegir una opción o buscarla escribiendo | `SelectInput` en `ApplicationInputs.tsx` | Filtros de ofertas, localidades y formularios. Activá `autocomplete` para filtrar las opciones. El selector admite identificadores explícitos y genera uno cuando se omite. |
| Ingresar una fecha | `CalendarInput` en `ApplicationInputs.tsx` | La postulación usa el mismo campo para escribir la fecha o elegirla del calendario. Admite límites con `min` y `max`. |
| Buscar texto libre | `SearchInput` en `search.tsx` | Ofertas, ayuda y filtros del panel. La pantalla controla la consulta con `useDebouncedSearch`. Al limpiar, el componente envía la consulta vacía y devuelve el foco al campo. Ubicalo dentro de un contenedor con posición relativa. |
| Alinear contenido de página | `PageContainer` | Encabezados, navegación, contenido y pie del portal. La propiedad `as` conserva la semántica del elemento y `className` permite ajustar el espaciado local. |
| Mostrar datos tabulares | `DataTable`, `TableHead`, `TableRow`, `TableHeader`, `TableCell`, `TableCaption` y `TableEmptyRow` | El panel comparte la región desplazable con nombre accesible, los encabezados y el espaciado de las celdas. Cada vista determina sus columnas, orden y acciones. |
| Ordenar y paginar | `SortableTableHeader` y `TablePagination` | Comparten etiquetas y navegación accesibles. Las páginas del panel generan URLs con sus filtros y su orden. Los diálogos pasan una función para cambiar de página en el lugar. |
| Armar filtros y formularios | `Form`, `FilterSearchForm`, `Toolbar` y `Label` | Reutilizan el layout y los controles. Las pantallas conservan sus parámetros de búsqueda y las acciones de cada formulario. |
| Mostrar paneles y diálogos | `Card`, `Dialog`, `DialogHeader`, `DialogBody` y `DialogClose` | Comparten los contenedores, encabezados y el botón de cierre. Cada diálogo conserva su título accesible y su ciclo de apertura y cierre. |

Los componentes viven en `src/components/ui/`. Los estilos municipales de botones también se pueden aplicar a enlaces. Los campos ocultos de los formularios siguen usando HTML nativo.


## Íconos, ilustraciones y animaciones

Importá los íconos SVG desde `src/assets/icons/`. El catálogo reexporta las piezas de Lucide que usa el sitio y conserva sus propiedades de tamaño, trazo y accesibilidad.

Las ilustraciones SVG del portal y del panel viven en `src/assets/illustrations/`. `HelpIllustration` admite escenas de la guía y una entrada opcional con `animateIn`. Los keyframes y las clases de movimiento reutilizables están en `src/assets/animations/`. Las animaciones de entrada y de interacción respetan la preferencia de movimiento reducido.
