export const workSchedules = ["Jornada completa", "Jornada parcial"] as const;
export const timeSlots = ["Mañana", "Tarde", "Noche"] as const;

export const proposalLocations = [
  "Caseros",
  "Churruca",
  "Ciudadela",
  "Ciudad Jardín",
  "El Libertador",
  "José Ingenieros",
  "Loma Hermosa",
  "Martín Coronado",
  "Once de Septiembre",
  "Pablo Podestá",
  "Remedios de Escalada de San Martín",
  "Sáenz Peña",
  "Santos Lugares",
  "Villa Bosch",
  "Villa Raffo",
] as const;

export const remoteLocation = "No aplica";

export const quickRequirements = [
  "Secundario completo",
  "Formación técnica",
  "Experiencia previa en el puesto",
  "Licencia de conducir vigente",
  "Disponibilidad para turnos rotativos",
] as const;

export const screeningQuestions = [
  "¿Cuál es el nivel educativo más alto que alcanzaste?",
  "¿Cuántos años de experiencia tenés en el rubro?",
  "¿En qué tareas del puesto tenés experiencia?",
  "¿Tenés disponibilidad para trabajar en turnos rotativos?",
] as const;

export const maxScreeningQuestions = 10;
export const maxScreeningQuestionLength = 200;

export const acceptedRequirements = [
  ...quickRequirements,
  "Experiencia en manejo de autoelevador (clark)",
] as const;

export const statusLabels = {
  pending: "Pendiente",
  approved: "Aprobada",
  rejected: "Rechazada",
} as const;

export const typeLabels = {
  empleo: "Oferta de empleo",
  habilidad: "Propuesta de habilidad",
} as const;

export const maxBytes = 64 * 1024;
