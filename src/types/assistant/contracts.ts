import type { assistantAnswer } from "@/schemas/assistant/answer";
import type { assistantPrior } from "@/schemas/assistant/prior";
import type { z } from "zod";

export type AssistantAnswer = z.infer<typeof assistantAnswer>;

export type PriorTurn = z.output<typeof assistantPrior>[number];
