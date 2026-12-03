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

export const states = [
  "valid",
  "confirmed",
  "already_confirmed",
  "expired",
  "invalid",
] as const;
