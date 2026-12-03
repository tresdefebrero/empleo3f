import type { CvGoal } from "@/constants/cv/guide";

type PromptKey =
  | `task.${CvGoal}`
  | "job"
  | "experience"
  | "studies"
  | "interests"
  | "missingJob"
  | "accuracy"
  | "relevance"
  | "structure";

export function titleFromQuery(value?: string | string[]) {
  return (Array.isArray(value) ? value[0] : value)?.trim().slice(0, 180) || "";
}

export function cvPrompt(
  t: (key: PromptKey) => string,
  goal: CvGoal,
  job: string,
  experience: string,
  studies: string,
  interests: string,
) {
  const facts = [
    [t("job"), job],
    [t("experience"), experience],
    [t("studies"), studies],
    [t("interests"), interests],
  ].flatMap(([name, value]) =>
    value.trim() ? [name + ": " + value.trim()] : [],
  );
  return [
    t(`task.${goal}`),
    facts.join("\n"),
    !job.trim() && t("missingJob"),
    t("accuracy"),
    t("relevance"),
    t("structure"),
  ]
    .filter(Boolean)
    .join("\n\n");
}
