import type { CvGoal } from "@/types/cv/guide";

export type PromptKey =
  | `task.${CvGoal}`
  | "job"
  | "experience"
  | "studies"
  | "interests"
  | "missingJob"
  | "accuracy"
  | "relevance"
  | "structure";
