import { optionTypes } from "@/constants/application";
import { applicationFieldError } from "@/services/applications/field-validation";
import type { ApplicationAnswer } from "@/types/applications/contracts";
import type { Job } from "@/types/offers/offer";
import { fieldBindings } from "./field-bindings";
import { webUrl } from "@/utils/url/web-url";

export function parseAnswers(
  fields: Job["fields"],
  data: FormData,
): ApplicationAnswer[] {
  const bindings = fieldBindings(fields);
  return fields.flatMap((field, index) => {
    if (field.type === "file") return [];
    const fail = (): never => {
      throw new Error("Revisá la respuesta a «" + field.label + "».");
    };
    const raw = data.getAll(bindings[index]);
    const values = raw
      .map((v) =>
        typeof v === "string" && v.length <= 4000 ? v.trim() : fail(),
      )
      .filter(Boolean);
    if (field.required && !values.length) return fail();
    const multiple =
      field.type === "multiselect" ||
      (field.type === "checkbox" && !!field.options?.length);
    if (!multiple && values.length > 1) return fail();
    if (multiple && new Set(values).size !== values.length) return fail();
    if (
      (optionTypes.has(field.type) || multiple) &&
      values.some((v) => !field.options?.includes(v))
    )
      return fail();
    const answer = values[0] || "";
    if (answer) {
      if (field.type === "checkbox" && !multiple && answer !== "Sí")
        return fail();
      const binding = bindings[index];
      const type =
        binding === "email"
          ? "email"
          : binding === "phone"
            ? "tel"
            : field.type;
      const error = applicationFieldError(type, field.label, answer);
      if (error) throw new Error(field.label + ". " + error);
      if (field.type === "url" && !webUrl(answer)) return fail();
      if (field.type === "number" && !Number.isFinite(Number(answer)))
        return fail();
    }
    return [{ label: field.label, answer: multiple ? values : answer }];
  });
}
