# Componentes de interfaz

La revisión del código del portal y del panel encontró tres patrones repetidos. Los formularios definían por separado la apariencia de campos, casillas e interruptores. Los buscadores repetían el manejo del botón de limpieza y del foco. Las pantallas del panel aplicaban el espaciado a cada celda de tabla. El selector con autocompletado y el calendario ya compartían implementación.

| Necesidad | Componente | Uso en el sitio |
| --- | --- | --- |
| Mostrar encabezados | `Heading` | Indicá el nivel semántico con `as` y elegí la variante visual según el contexto. Usá `page` para títulos de página, `section` o `subsection` para secciones y `cardLead` para un título de tarjeta con ancho de lectura. |
| Mostrar un párrafo | `Paragraph` | Usá `reading` para texto de lectura, `supporting` o `helper` para ayuda y `cardLead` para acompañar un título de tarjeta. Podés extender el espaciado con `className` y conservar atributos como `role` y `aria-live`. |
| Navegar o abrir un recurso | `Link` | La navegación predeterminada usa next-intl en el portal y el panel. Usá `navigation="native"` para anclas locales, descargas, correo y enlaces externos. Las variantes `inline`, `primary` y `secondary` reutilizan los estilos municipales. |
| Ejecutar una acción | `Button` en `Controls.tsx` | Acciones principales y secundarias, controles compactos, botones de ícono y acciones con presentación propia. Indicá `type="button"` para acciones internas de un formulario. Los enlaces de navegación conservan su destino y semántica de enlace. |
| Etiquetar un campo o mostrar un estado | `Label`, `Legend` y `StatusLabel` | Las etiquetas de formulario mantienen la asociación con el campo y pueden mostrar su obligatoriedad. Los indicadores de estado comparten variantes para texto breve. |
| Mostrar contenido en una tarjeta | `Card` | Reutilizá los estilos de superficie, tarjeta elevada, tarjeta de formulario o panel. Elegí la semántica con `as` y el espaciado común con `padding`. |
| Ingresar texto | `Input` y `Textarea` en `Controls.tsx` | El panel y el portal usan los controles con sus etiquetas, nombres, límites y atributos de validación. La variante redondeada se usa en propuestas. |
| Marcar opciones | `ChoiceInput` y `Switch` en `Controls.tsx` | Casillas para selección múltiple, radios para selección exclusiva e interruptores para opciones binarias. |
| Elegir una opción o buscarla escribiendo | `SelectInput` en `ApplicationInputs.tsx` | Filtros de ofertas, localidades y formularios. Usá `variant="filter"` para ocupar el ancho de un filtro y activá `autocomplete` para filtrar las opciones. El selector admite identificadores explícitos y genera uno cuando se omite. |
| Ingresar una fecha | `CalendarInput` en `ApplicationInputs.tsx` | La postulación usa el mismo campo para escribir la fecha o elegirla del calendario. Admite límites con `min` y `max`. |
| Buscar texto libre | `SearchInput` en `search.tsx` | Ofertas, ayuda y filtros del panel. La pantalla controla la consulta con `useDebouncedSearch`. Al limpiar, el componente envía la consulta vacía y devuelve el foco al campo. Ubicalo dentro de un contenedor con posición relativa. |
| Alinear contenido de página | `PageContainer` | Encabezados, navegación, contenido y pie del portal. La propiedad `as` conserva la semántica del elemento. Las variantes `featurePage`, `feature` y `message` comparten el ancho y el espaciado de cada tipo de vista. |
| Mostrar datos tabulares | `DataTable`, `TableHead`, `TableRow`, `TableHeader`, `TableCell`, `TableCaption` y `TableEmptyRow` | El panel comparte la región desplazable con nombre accesible, los encabezados y el espaciado de las celdas. Cada vista determina sus columnas, orden y acciones. |
| Ordenar y paginar | `SortableTableHeader`, `TableSortInputs` y `TablePagination` | Comparten etiquetas y navegación accesibles. La cabecera compartida alterna la dirección y recibe una función que genera el enlace con los filtros o aplica el cambio en el diálogo. Los formularios reutilizan los campos ocultos de orden. |
| Mostrar pestañas en una vista | `Tabs` y `TabPanel` | El directorio de ofertas y las guías del portal y del panel comparten la selección, los atributos accesibles y la navegación con flechas, Inicio y Fin. |
| Cambiar de vista mediante enlaces | `TabNavigation` | Las propuestas y el período del panel conservan sus URLs y marcan el enlace activo con `aria-current`. |
| Armar filtros y formularios | `Form`, `FilterSearchForm`, `Toolbar` y `Label` | Reutilizan el layout y los controles. Las pantallas conservan sus parámetros de búsqueda y las acciones de cada formulario. |
| Seleccionar filas y aplicar acciones masivas | `BulkSelection`, `BulkHeader` y `BulkCell` | Comparten la selección total y parcial, el contador y la confirmación. La pantalla indica qué resultados integran la selección y qué operación corresponde a cada acción. |
| Mostrar avisos transitorios | `ToastProvider` y `useToast` | El panel y el asistente comparten la presentación y el cierre. Los errores permanecen visibles hasta que se cierran. Los avisos de confirmación tras una redirección del panel se convierten en toasts mediante `ActionNotices`. |
| Desplegar contenido en el lugar | `Disclosure` | Las guías y preguntas frecuentes comparten variantes para el encabezado, el estado abierto y el contenido. |
| Mostrar paneles y diálogos | `Card`, `Dialog`, `DialogHeader`, `DialogBody` y `DialogClose` | Comparten los contenedores, encabezados y el botón de cierre. Cada diálogo conserva su título accesible y su ciclo de apertura y cierre. |

`src/components/ui/` contiene el kit transversal. Cada componente define sus variantes de presentación. Usá esas variantes para repetir un patrón y aplicá clases directamente sólo para el layout local. `src/components/<funcionalidad>/` reúne piezas de un mismo módulo que se usan desde varias rutas, como el asistente. Las piezas de una sola pantalla viven junto a su ruta. Los hooks propios se agrupan por módulo en `src/hooks/`.

## Íconos, ilustraciones y animaciones

Importá los íconos SVG desde `src/assets/icons/`. El catálogo reexporta las piezas de Lucide que usa el sitio y conserva sus propiedades de tamaño, trazo y accesibilidad.

Las ilustraciones SVG del portal y del panel viven en `src/assets/illustrations/`. `HelpIllustration` admite escenas de la guía y una entrada opcional con `animateIn`. Los keyframes y las clases de movimiento reutilizables están en `src/assets/animations/`. Las animaciones de entrada y de interacción respetan la preferencia de movimiento reducido.
