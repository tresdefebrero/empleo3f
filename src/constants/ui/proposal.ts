export const topics = [
  "title",
  "organization",
  "description",
  "location",
  "modality",
  "quickRequirements",
  "requirements",
  "screeningQuestions",
  "inclusion",
  "contact",
] as const;

export const checks = ["audience", "availability", "contact"] as const;

export const choice =
  "flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-line px-3 py-2 text-sm has-checked:border-navy has-checked:bg-mint focus-within:outline-2 focus-within:outline-navy";

export const states = [
  "valid",
  "confirmed",
  "already_confirmed",
  "expired",
  "invalid",
] as const;
