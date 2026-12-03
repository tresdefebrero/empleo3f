export type AdminGuide = {
  slug: string;
  title: string;
  summary: string;
  steps: string[];
  href: string;
  art: "search" | "apply" | "alerts" | "offer" | "skill" | "assistant" | "cv";
  keywords: string;
};
export const adminGuides: AdminGuide[] = [
  {
    slug: "resumen",
    title: "Leer el resumen del panel",
    summary: "Compará la actividad del portal y encontrá trabajo pendiente.",
    href: "/admin",
    art: "search",
    keywords:
      "estadisticas métricas tablero inicio actividad período 7 30 90 indicadores",
    steps: [
      "Abrí Resumen y elegí el período que querés analizar.",
      "Compará las ofertas creadas, las postulaciones recibidas y las propuestas. La cantidad de ofertas abiertas hoy corresponde al estado actual.",
      "Seguí el enlace de una tarea pendiente para abrir el listado correspondiente.",
    ],
  },
  {
    slug: "crear-oferta",
    title: "Crear o editar una oferta",
    summary: "Prepará la ficha y revisá las preguntas antes de publicarla.",
    href: "/admin/ofertas/nueva",
    art: "offer",
    keywords:
      "alta nueva publicar publicación editar vacante requisitos formulario preguntas borrador",
    steps: [
      "Desde Ofertas elegí Crear oferta, o abrí una existente para editar.",
      "Completá el puesto, la ubicación y los detalles de la convocatoria. Revisá las preguntas y la vista previa de la postulación.",
      "Guardá como borrador si todavía estás preparando la ficha. Para recibir postulaciones, guardala publicada y con la convocatoria abierta.",
    ],
  },
  {
    slug: "archivo",
    title: "Archivar o restaurar ofertas",
    summary:
      "Retirá una ficha del sitio público y recuperala cuando haga falta.",
    href: "/admin/ofertas/archivo",
    art: "offer",
    keywords:
      "archivo archivar restaurar recuperar ocultar retirar despublicar cerrar convocatoria",
    steps: [
      "Buscá la oferta en el listado y elegí la acción de archivar.",
      "Para recuperarla, entrá a Archivo desde Ofertas y seleccioná Restaurar.",
      "La oferta restaurada queda como borrador. Abrila, revisá sus condiciones y publicala cuando corresponda.",
    ],
  },
  {
    slug: "acciones-en-lote",
    title: "Aplicar acciones en lote",
    summary: "Procesá varias ofertas o propuestas de una misma lista.",
    href: "/admin/ofertas",
    art: "skill",
    keywords:
      "lotes masivas masivo múltiples selección seleccionar varias todas filtro ordenar columnas",
    steps: [
      "En Ofertas o Propuestas filtrá el listado antes de marcar las filas que querés cambiar.",
      "Revisá la selección y elegí una acción disponible para esos registros.",
      "Comprobá el resultado del lote. Los elementos que ya cambiaron pueden figurar como omitidos.",
    ],
  },
  {
    slug: "revisar-postulacion",
    title: "Revisar una postulación y su CV",
    summary:
      "Consultá las respuestas, descargá el archivo y actualizá la revisión.",
    href: "/admin/postulaciones",
    art: "cv",
    keywords:
      "candidato postulante curriculum currículum cv revisar revisada marcar deshacer ficha descargar descarga respuestas descartada",
    steps: [
      "En Postulaciones buscá a la persona por nombre o correo y abrí su ficha.",
      "Leé las respuestas y descargá el CV de esa postulación desde la sesión actual.",
      "Marcá la postulación como revisada. Si fue un error, podés deshacer la revisión. Una postulación descartada debe restaurarse antes de cambiar su revisión.",
    ],
  },
  {
    slug: "compartir-postulaciones",
    title: "Compartir una ficha o un informe",
    summary: "Usá las acciones de los postulantes asociados a una oferta.",
    href: "/admin/ofertas",
    art: "apply",
    keywords:
      "postulantes pdf informe enviar correo email compartir enlace descargar informe exportar",
    steps: [
      "En Ofertas abrí el número de postulaciones de la búsqueda.",
      "Ubicá a la persona. Usá las acciones de la fila para copiar su enlace administrativo o solicitar el envío del informe al destinatario que indiques.",
      "Para obtener el conjunto de informes de la oferta, usá Descargar todas en PDF. En la demostración trabajá con perfiles y direcciones ficticios.",
    ],
  },
  {
    slug: "evaluar-propuestas",
    title: "Evaluar propuestas recibidas",
    summary: "Revisá ofertas y habilidades presentadas desde el sitio público.",
    href: "/admin/propuestas",
    art: "skill",
    keywords:
      "empresa vecino aprobar rechazar aprobación rechazo habilidad taller servicio propuesta pendiente confirmación",
    steps: [
      "Entrá a Propuestas y elegí el estado pendiente. Una propuesta llega al panel cuando quien la envió confirma su correo.",
      "Abrí el detalle y revisá qué se ofrece y cómo contactar a la persona responsable.",
      "Elegí aprobar o rechazar y guardá la decisión. Para difundir una vacante aprobada, gestioná su ficha desde Ofertas.",
    ],
  },
  {
    slug: "boletin",
    title: "Gestionar suscripciones y boletines",
    summary:
      "Consultá los sectores elegidos y cambiá la frecuencia de entrega.",
    href: "/admin/suscripciones",
    art: "alerts",
    keywords:
      "suscriptor suscripciones newsletter boletin alertas frecuencia diario semanal correo verificada lunes horario",
    steps: [
      "En Suscripciones buscá por correo y filtrá por estado para ver las preferencias activas y los cambios pendientes.",
      "Abrí la configuración del boletín y elegí frecuencia diaria o semanal. Guardá el cambio.",
      "El envío diario está programado para las 09:00 de Argentina y el semanal para los lunes a esa hora. Cada edición reúne novedades abiertas de los sectores confirmados.",
    ],
  },
  {
    slug: "historial",
    title: "Consultar el historial de cambios",
    summary: "Identificá el usuario, la acción y los registros afectados.",
    href: "/admin/historial",
    art: "search",
    keywords:
      "auditoria historial trazabilidad cambios quien modifico antes despues grupo operación",
    steps: [
      "En Historial buscá por usuario o ID de registro y, si hace falta, filtrá por acción.",
      "Abrí la operación para comparar los valores anteriores y posteriores de cada registro.",
      "Las modificaciones de un mismo lote se agrupan. El historial muestra cambios de datos y protege las respuestas privadas de postulantes.",
    ],
  },
  {
    slug: "sesiones",
    title: "Administrar tus sesiones",
    summary: "Revisá los accesos de tu cuenta desde el perfil.",
    href: "/admin/perfil",
    art: "assistant",
    keywords:
      "perfil sesión sesiones cerrar salir acceso dispositivo navegador seguridad cuenta",
    steps: [
      "Abrí Perfil desde el panel y buscá la sección de sesiones.",
      "Identificá tu sesión actual y revisá cuándo se inició, su última actividad y cuándo vence. La tabla también muestra tus otras sesiones activas.",
      "Para salir del equipo que estás usando, cerrá tu sesión. Cuando vuelvas a entrar, descargá nuevamente el CV antes de marcar una nueva revisión.",
    ],
  },
  {
    slug: "mcp",
    title: "Conectar un cliente MCP",
    summary: "Habilitá consultas de lectura con una credencial personal.",
    href: "/admin/perfil",
    art: "assistant",
    keywords:
      "mcp api integracion conectar agente herramientas generar revocar token tokens bearer autorización credencial servidor cliente docs",
    steps: [
      "En Perfil generá un token personal para el cliente que va a consultar el portal.",
      "Configurá en el cliente la URL HTTPS de este portal seguida de /api/mcp. Enviá el token en la cabecera Authorization con el esquema Bearer.",
      "Consultá GET /api/mcp/docs para ver la documentación disponible. El MCP es de sólo lectura. Si dejás de usar la integración, revocá su token en Perfil.",
    ],
  },
];

export const adminFaq = [
  {
    q: "¿Por qué no puedo marcar una postulación como revisada?",
    a: "Descargá el CV de esa misma ficha en la sesión actual. Si está descartada, restaurala antes de cambiar la revisión.",
    slug: "revisar-postulacion",
  },
  {
    q: "¿Una propuesta aprobada ya aparece publicada?",
    a: "La aprobación registra la decisión sobre la propuesta. Para publicitar un puesto, gestioná la oferta que se mostrará en el directorio.",
    slug: "evaluar-propuestas",
  },
  {
    q: "¿Qué pasa cuando restauro una oferta?",
    a: "Vuelve al listado como borrador. Revisá la ficha y publicala para que se vea nuevamente.",
    slug: "archivo",
  },
  {
    q: "¿Se envía el boletín si no hay novedades?",
    a: "El worker envía un boletín sólo cuando hay ofertas abiertas nuevas que coinciden con las preferencias confirmadas de la suscripción.",
    slug: "boletin",
  },
  {
    q: "¿El cliente MCP puede modificar ofertas?",
    a: "El acceso MCP permite consultas de lectura. Los cambios se realizan desde los módulos administrativos.",
    slug: "mcp",
  },
];
export const adminGlossary = [
  {
    term: "Borrador",
    meaning:
      "Oferta guardada en el panel que aún no es visible en el directorio público.",
  },
  {
    term: "Convocatoria abierta",
    meaning:
      "Estado de una búsqueda que admite postulaciones cuando su ficha está publicada.",
  },
  {
    term: "Lote",
    meaning:
      "Conjunto de registros seleccionados para aplicar una acción en una sola operación.",
  },
  {
    term: "Revisión",
    meaning:
      "Marca que el equipo asigna a una postulación después de descargar su CV.",
  },
  {
    term: "Sesión",
    meaning: "Acceso autenticado de una cuenta desde un navegador.",
  },
  {
    term: "Token Bearer",
    meaning:
      "Credencial personal que un cliente MCP presenta en la cabecera Authorization.",
  },
];
const fold = (s: string) =>
  s.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
const stop = new Set(
  "como puedo donde debo hago para que por una las los del hay mis mi un el la de en al a y esta están es se me quiero cual cuales tengo ver el con tus una sus mi".split(
    " ",
  ),
);
const synonyms: Record<string, string> = {
  conecto: "conectar",
  conectarme: "conectar",
  genero: "generar",
  revoco: "revocar",
  cierro: "cerrar",
  publico: "publicar",
  descargo: "descargar",
  apruebo: "aprobar",
  restauro: "restaurar",
  archivo: "archivo",
  reviso: "revisar",
  gestiono: "gestionar",
  credenciales: "credencial",
  tokens: "token",
  sesiones: "sesion",
  cuenta: "cuenta",
};
function tokens(q: string) {
  return [...new Set(fold(q).match(/[a-z0-9]+/g) || [])]
    .filter((t) => !stop.has(t))
    .map((t) => synonyms[t] ?? t);
}
export function matchesGuideText(q: string, text: string) {
  const wanted = tokens(q),
    hay = fold(text);
  return (
    !q.trim() || (wanted.length > 0 && wanted.every((t) => hay.includes(t)))
  );
}
export function searchAdminGuides(q: string) {
  const wanted = tokens(q);
  if (!q.trim()) return adminGuides;
  if (!wanted.length) return [];
  return adminGuides
    .map((guide) => {
      const primary = fold(guide.title + " " + guide.keywords),
        body = fold(guide.summary + " " + guide.steps.join(" "));
      const scores = wanted.map((t) =>
        primary.includes(t) ? 4 : body.includes(t) ? 1 : 0,
      );
      return {
        guide,
        score: scores.every(Boolean) ? scores.reduce<number>((a, b) => a + b, 0) : 0,
      };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.guide);
}
