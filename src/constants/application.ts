export const fieldTypes = [
  "text",
  "textarea",
  "email",
  "tel",
  "url",
  "number",
  "date",
  "select",
  "radio",
  "multiselect",
  "checkbox",
  "file",
] as const;

export const optionTypes = new Set(["select", "radio", "multiselect"]);

export const MAX_CV = 4 * 1024 * 1024;

export const MAX_MULTIPART = MAX_CV + 512 * 1024;

export const applicationSteps = [
  "Datos de contacto",
  "Preguntas y CV",
  "Revisar y enviar",
] as const;

export const contactNames = new Set(["name", "email", "phone"]);

export const defaults = [
  { name: "name", label: "Nombre y apellido", type: "text", required: true },
  { name: "email", label: "Correo electrónico", type: "email", required: true },
  { name: "phone", label: "Teléfono", type: "tel", required: false },
  { name: "cv", label: "CV en PDF", type: "file", required: true },
];
