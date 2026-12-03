import type { AssistantAnswer } from "@/types/assistant/contracts";

export type GeminiSource = {
  id: string;
  fact: string;
  links: AssistantAnswer["links"];
  copies?: AssistantAnswer["copies"];
};
