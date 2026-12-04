import type { Job } from "@/types/offers/offer";
import { foldBasicText } from "@/utils/text/fold";

export function fieldBindings(fields: Job["fields"]): string[] {
  const used = new Set<string>();
  return fields.map((field, index) => {
    const label = foldBasicText(field.label);
    let binding = "field_" + index;
    if (field.type === "file") binding = "cv";
    else if (
      field.type === "email" ||
      /correo electronico|^e-?mail\b/.test(label)
    )
      binding = "email";
    else if (/nombre.*apellido|apellido.*nombre|nombre completo/.test(label))
      binding = "name";
    else if (field.type === "tel" || /telefono|celular/.test(label))
      binding = "phone";
    if (used.has(binding)) binding = "field_" + index;
    used.add(binding);
    return binding;
  });
}
