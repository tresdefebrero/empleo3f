import { z } from "zod";
import { fieldTypes, maxQuestionLabelLength, optionTypes } from "@/constants/application";

export const fieldSchema = z
  .object({
    label: z.string().trim().min(1).max(maxQuestionLabelLength),
    type: z.enum(fieldTypes),
    required: z.boolean(),
    options: z.array(z.string().trim().min(1).max(180)).max(40).optional(),
  })
  .superRefine((field, ctx) => {
    if (optionTypes.has(field.type) && !field.options?.length) {
      ctx.addIssue({
        code: "custom",
        params: { translationKey: "missingOptions" },
      });
    }
    if (field.options && new Set(field.options).size !== field.options.length) {
      ctx.addIssue({
        code: "custom",
        params: { translationKey: "uniqueOptions" },
      });
    }
  });
