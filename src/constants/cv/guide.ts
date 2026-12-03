export const cvGoals = ["crear", "adaptar", "revisar"] as const;
export type CvGoal = (typeof cvGoals)[number];

export const cvGuideSteps = ["goal", "background", "result"] as const;

export const cvProfileFields = [
  { key: "experience", art: "offer" },
  { key: "studies", art: "apply" },
  { key: "interests", art: "skill" },
] as const;

export const cvAssistantProviders = [
  { name: "ChatGPT", href: "https://chatgpt.com/" },
  { name: "Claude", href: "https://claude.ai/" },
  { name: "Gemini", href: "https://gemini.google.com/" },
] as const;
