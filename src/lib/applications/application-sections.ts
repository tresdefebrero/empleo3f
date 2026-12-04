import type { ApplicationField, DefaultApplicationField } from "@/types/applications/application-sections";
import type { Job } from "@/types/offers/offer";
import { contactNames, defaults } from "@/constants/application";
import { fieldBindings } from "@/services/applications/answers";

export function applicationSections(
  configured: Job["fields"],
  defaultLabel: (name: DefaultApplicationField) => string,
): [ApplicationField[], ApplicationField[]] {
  const bindings = fieldBindings(configured);
  const fields = [
    ...configured.map((field, index) => ({ ...field, name: bindings[index] })),
    ...defaults
      .filter((field) => !bindings.includes(field.name))
      .map((field) => ({ ...field, label: defaultLabel(field.name) })),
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
