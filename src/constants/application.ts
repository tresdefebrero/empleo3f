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

export const maxOfferQuestions = 80;
export const maxQuestionLabelLength = 200;

export const optionTypes = new Set(["select", "radio", "multiselect"]);

export const MAX_CV = 4 * 1024 * 1024;

export const MAX_MULTIPART = MAX_CV + 512 * 1024;

export const applicationSteps = ["contact", "questions", "review"] as const;

export const contactNames = new Set(["name", "email", "phone"]);

export const defaults = [
  { name: "name", type: "text", required: true },
  { name: "email", type: "email", required: true },
  { name: "phone", type: "tel", required: false },
  { name: "cv", type: "file", required: true },
] as const;
