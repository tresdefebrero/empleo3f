export const fieldTypes: Record<string, string> = {
  text: "Texto breve",
  textarea: "Texto extenso",
  email: "Correo electrónico",
  tel: "Teléfono",
  url: "Enlace",
  number: "Número",
  date: "Fecha",
  select: "Lista de opciones",
  radio: "Una opción",
  multiselect: "Varias opciones",
  checkbox: "Casilla de aceptación",
  file: "Archivo PDF de hasta 4 MB",
};

export const applicantsDialogQuery = {
  offer: "postulaciones",
  application: "app",
  sort: "ordenPostulantes",
  direction: "dirPostulantes",
} as const;
