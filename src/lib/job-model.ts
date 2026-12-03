import { applicationFieldError } from "./application-validation";
import { z } from "zod";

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
const optionTypes = new Set(["select", "radio", "multiselect"]);

export const fieldSchema = z
  .object({
    label: z.string().trim().min(1).max(200),
    type: z.enum(fieldTypes),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1).max(180)).max(40).optional(),
  })
  .superRefine((field, ctx) => {
    if (optionTypes.has(field.type) && !field.options?.length) {
      ctx.addIssue({
        code: "custom",
        message: "Las preguntas de selección necesitan opciones.",
      });
    }
    if (field.options && new Set(field.options).size !== field.options.length) {
      ctx.addIssue({
        code: "custom",
        message: "Las opciones deben ser diferentes.",
      });
    }
  });

export type Job = {
  id: string;
  title: string;
  description: string;
  location: string;
  source: string;
  status: "open" | "closed" | "unverified";
  fields: {
    label: string;
    type: string;
    required: boolean;
    options?: string[];
  }[];
};

export function officialUrl(value: unknown): string | null {
  if (typeof value !== "string") return null;
  try {
    const url = new URL(value);
    return ["https:", "http:"].includes(url.protocol) &&
      !url.username &&
      !url.password
      ? url.href
      : null;
  } catch {
    return null;
  }
}

export type Publication = "published" | "draft" | "archived";

export const jobSchema = z.object({
  publication: z.enum(["draft", "published"]).optional(),
  title: z.string().trim().min(1).max(180),
  description: z.string().trim().min(1).max(20000),
  location: z.string().trim().min(1).max(200),
  source: z.string().trim().min(1).max(300),
  sourceUrl: z
    .string()
    .trim()
    .max(1500)
    .refine((v) => !v || !!officialUrl(v), "Ingresá una URL http o https.")
    .optional(),
  status: z.enum(["open", "closed", "unverified"]),
  fields: z
    .array(fieldSchema)
    .max(80)
    .refine(
      (fields) => fields.filter((f) => f.type === "file").length <= 1,
      "Se admite un CV en PDF por postulación.",
    ),
});
export type JobInput = z.infer<typeof jobSchema>;

export const MAX_CV = 4 * 1024 * 1024;

export function fieldBindings(fields: Job["fields"]): string[] {
  const used = new Set<string>();
  return fields.map((field, index) => {
    const label = field.label
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase();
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

export function parseAnswers(
  fields: Job["fields"],
  data: FormData,
): { label: string; answer: string | string[] }[] {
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
      if (field.type === "url" && !officialUrl(answer)) return fail();
      if (field.type === "number" && !Number.isFinite(Number(answer)))
        return fail();
    }
    return [{ label: field.label, answer: multiple ? values : answer }];
  });
}
