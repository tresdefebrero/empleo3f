# Componentes de interfaz

El portal y el panel comparten un kit de controles, campos, navegación, tablas, estados y superficies. Cada fila de la tabla indica qué componente usar en un recorrido nuevo.

| Necesidad | Componente | Uso en el sitio |
| --- | --- | --- |
| Mostrar encabezados | `Heading` | Indicá el nivel semántico con `as` y elegí la variante visual según el contexto. Usá `display` para portadas, `page` para títulos de página, `section` y `subsection` para secciones, `card` y `small` para títulos compactos, `label` para rótulos y `eyebrow` para antetítulos. |
| Mostrar un párrafo | `Paragraph` | Usá `body` para heredar el estilo del contenedor, `lead` para introducciones, `reading` para texto de lectura, `small` para ayudas, `caption` para notas breves y `eyebrow` para antetítulos. |
| Navegar o abrir un recurso | `Link` | La navegación predeterminada usa next-intl en el portal y el panel. Usá `navigation="native"` para anclas locales, descargas, correo y enlaces externos. Las variantes `inline`, `primary` y `secondary` reutilizan los estilos municipales. |
| Ejecutar una acción | `Button` en `Controls.tsx` | Acciones principales y secundarias, controles compactos, botones de ícono y acciones con presentación propia. Indicá `type="button"` para acciones internas de un formulario. Los enlaces de navegación conservan su destino y semántica de enlace. |
| Etiquetar un campo o mostrar un estado | `Label`, `Legend` y `StatusLabel` | Las etiquetas de formulario mantienen la asociación con el campo y pueden mostrar su obligatoriedad. Los indicadores de estado comparten variantes para texto breve. |
| Mostrar contenido en una tarjeta | `Card` | Usá `surface` para una superficie neutra, `clipped` para paneles que recortan su contenido, `tinted` para avisos sobre fondo menta y `floating` para tarjetas sobre fondos de página. Las variantes de formulario y panel conservan su espaciado. Elegí la semántica con `as` y el espaciado común con `padding`. |
| Ingresar texto | `Input` y `Textarea` en `Controls.tsx` | El panel y el portal usan los controles con sus etiquetas, nombres, límites y atributos de validación. La variante redondeada se usa en propuestas. |
| Marcar opciones | `ChoiceInput` y `Switch` en `Controls.tsx` | Casillas para selección múltiple, radios para selección exclusiva e interruptores para opciones binarias. |
| Elegir una opción o buscarla escribiendo | `SelectInput` | Filtros de ofertas, localidades y formularios. Usá `variant="filter"` para ocupar el ancho de un filtro y activá `autocomplete` para filtrar las opciones. El selector admite identificadores explícitos y genera uno cuando se omite. |
| Ingresar una fecha | `CalendarInput` | La postulación usa el mismo campo para escribir la fecha o elegirla del calendario. Admite límites con `min` y `max`. |
| Buscar texto libre | `SearchInput` en `search.tsx` | Ofertas, ayuda y filtros del panel. La pantalla controla la consulta con `useDebouncedSearch`. Al limpiar, el componente envía la consulta vacía y devuelve el foco al campo. Ubicalo dentro de un contenedor con posición relativa. |
| Alinear contenido de página | `PageContainer` | Encabezados, navegación, contenido y pie del portal. La propiedad `as` conserva la semántica del elemento. Las variantes `featurePage`, `feature` y `message` comparten el ancho y el espaciado de cada tipo de vista. `centered` centra el contenido en la ventana, como en el acceso al panel. |
| Mostrar fecha y hora | `DateTime` | Recibe milisegundos o un timestamp almacenado. Muestra la hora de Argentina por defecto y admite `format="utc"` para columnas que se presentan en UTC. Emite la fecha ISO como valor semántico. |
| Mostrar datos tabulares | `DataTable`, `TableHead`, `TableBody`, `TableRow`, `TableHeader`, `TableCell`, `TableCaption` y `TableEmptyRow` | El panel comparte la región desplazable con nombre accesible, los encabezados y el espaciado de las celdas. Cada vista determina sus columnas, orden y acciones. |
| Ordenar y paginar | `SortableTableHeader`, `TableSortInputs` y `TablePagination` | Comparten etiquetas y navegación accesibles. La cabecera compartida alterna la dirección y recibe una función que genera el enlace con los filtros o aplica el cambio en el diálogo. Los formularios reutilizan los campos ocultos de orden. |
| Mostrar pestañas en una vista | `Tabs` y `TabPanel` | El directorio de ofertas y las guías del portal y del panel comparten la selección, los atributos accesibles y la navegación con flechas, Inicio y Fin. |
| Cambiar de vista mediante enlaces | `TabNavigation` | Las propuestas y el período del panel conservan sus URLs y marcan el enlace activo con `aria-current`. |
| Indicar el paso actual | `FormSteps` | El editor de ofertas, la postulación pública y el generador de CV comparten una lista ordenada con `aria-current="step"`. Cada formulario conserva su validación, sus datos y sus acciones de envío. |
| Armar filtros y formularios | `Form`, `Fieldset`, `Legend`, `HiddenInput` y `FilterSearchForm` | Reutilizan el layout y los controles. Las pantallas conservan sus parámetros de búsqueda y las acciones de cada formulario. |
| Seleccionar filas y aplicar acciones masivas | `BulkSelection`, `BulkHeader` y `BulkCell` | Comparten la selección total y parcial, el contador y la confirmación. La pantalla indica qué resultados integran la selección y qué operación corresponde a cada acción. |
| Mostrar un error de formulario | `FormErrorMessage` | Muestra el error con `role="alert"` y el tono de error del kit cuando hay un mensaje. |
| Mostrar avisos transitorios | `ToastProvider` y `useToast` | El panel y el asistente comparten la presentación y el cierre. Los errores permanecen visibles hasta que se cierran. Los avisos de confirmación tras una redirección del panel se convierten en toasts mediante `ActionNotices`. |
| Desplegar contenido en el lugar | `Disclosure` | Las guías y preguntas frecuentes comparten variantes para el encabezado, el estado abierto y el contenido. |
| Mostrar paneles y diálogos | `Card`, `Dialog`, `DialogHeader`, `DialogBody` y `DialogClose` | Comparten los contenedores, encabezados y el botón de cierre. Cada diálogo conserva su título accesible y su ciclo de apertura y cierre. |

`src/components/ui/` contiene el kit transversal. Cada componente define sus variantes de presentación. Elegí una variante del kit para repetir un patrón. Aplicá clases locales donde la pantalla defina su layout. `src/components/<funcionalidad>/` reúne piezas de un mismo módulo que se usan desde varias rutas, como el asistente. Las piezas de una sola pantalla viven junto a su ruta. Los hooks propios se agrupan por módulo en `src/hooks/`.

## Estado de los formularios

Usá `useFormStep` para mover el foco al encabezado cuando cambia el paso. En formularios que llaman a una API desde el cliente, `useFormSubmission` comparte el estado pendiente y el bloqueo de envíos simultáneos. Cada módulo decide cómo leer sus campos, validar los datos y formar la solicitud. Los formularios que usan Server Actions y muestran el resultado en la misma pantalla obtienen su estado pendiente de `useActionState`.

## Tipografía

Elegí una variante de la escala compartida según la función del texto. Ajustá el color con `tone`, el peso con `weight` y el uso de mayúsculas con `uppercase`. Usá `className` para espaciado, ancho y ajustes de impresión. Mantené atributos semánticos y accesibles como `as`, `role` y `aria-live`.

## Íconos, ilustraciones y animaciones

Importá los íconos SVG desde `src/assets/icons/`. El catálogo reexporta las piezas de Lucide que usa el sitio y conserva sus propiedades de tamaño, trazo y accesibilidad.

Las ilustraciones SVG del portal y del panel viven en `src/assets/illustrations/`. `HelpIllustration` admite escenas de la guía y una entrada opcional con `animateIn`. Los keyframes y las clases de movimiento reutilizables están en `src/assets/animations/`. Las animaciones de entrada y de interacción respetan la preferencia de movimiento reducido.

## Auditoría de reutilización

| Revisión | Corrección y comprobación |
| --- | --- |
| Controles de selección y fecha | El selector y el calendario tienen módulos propios. Comparten la superficie emergente y separan sus interacciones en hooks. Se verificaron selección con teclado, Escape, edición en el campo y límites de fechas. |
| Superficies y contenedores | El login usa `PageContainer` y `Card`. El asistente y el generador de CV comparten la superficie recortada. La selección masiva y el aviso de credencial comparten la superficie menta. Los emergentes, desplegables y pestañas segmentadas reutilizan la superficie del kit con su semántica propia. |
| Formularios y tablas | Los cuerpos de las tablas del panel usan `TableBody`. Los formularios públicos y administrativos usan `Fieldset`, `Legend` y `HiddenInput`. Los desplegables de contenido usan `Disclosure`. |
| Piezas de varias rutas | El directorio y sus tarjetas viven en `components/offers/`. La revisión de postulaciones comparte diálogo, hooks y cliente de API. El encabezado y el pie del sitio se separan para que el pie se renderice en el servidor. |
| Interacción real | En la demo se eligió una localidad con teclado, se cambió la pestaña de resultados y se comprobó el retorno de foco al cerrar el asistente. Con datos ficticios se seleccionó una fila en el panel y se abrió una ficha. La descarga del CV ficticio habilitó la revisión y el aviso quedó visible dentro del diálogo. También se eligió una fecha en el formulario, se verificó que las fechas futuras estuvieran deshabilitadas y se abrió el directorio en un viewport de 390 píxeles sin desborde horizontal. |

La segunda pasada revisó 87 módulos JSX fuera del kit y de los renderizadores gráficos. El inventario abarcó botones, enlaces, campos, encabezados, párrafos, tablas y desplegables. Las primitivas nativas se mantienen dentro del kit, en recursos gráficos y en el renderizado específico de las tarjetas sociales.
