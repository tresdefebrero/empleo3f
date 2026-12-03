import { fieldBindings, type Job } from "./job-model";

export const applicationSteps = [
  "Datos de contacto",
  "Preguntas y CV",
  "Revisar y enviar",
] as const;
export type ApplicationField = Job["fields"][number] & {
  name: string;
  autocomplete: boolean;
};
const contactNames = new Set(["name", "email", "phone"]);
const defaults = [
  { name: "name", label: "Nombre y apellido", type: "text", required: true },
  { name: "email", label: "Correo electrónico", type: "email", required: true },
  { name: "phone", label: "Teléfono", type: "tel", required: false },
  { name: "cv", label: "CV en PDF", type: "file", required: true },
];

export function applicationSections(
  configured: Job["fields"],
): [ApplicationField[], ApplicationField[]] {
  const bindings = fieldBindings(configured);
  const fields = [
    ...configured.map((field, index) => ({ ...field, name: bindings[index] })),
    ...defaults.filter((field) => !bindings.includes(field.name)),
  ].map((field) => {
    const boundType =
      field.name === "email"
        ? "email"
        : field.name === "phone"
          ? "tel"
          : field.type;
    const autocomplete =
      (boundType === "select" || boundType === "radio") &&
      /localidad|lugar de residencia/i.test(field.label);
    return {
      ...field,
      type: autocomplete ? "select" : boundType,
      autocomplete,
      required:
        field.required ||
        field.name === "name" ||
        field.name === "email" ||
        boundType === "file",
    };
  });
  return [
    fields.filter((field) => contactNames.has(field.name)),
    fields.filter((field) => !contactNames.has(field.name)),
  ];
}
