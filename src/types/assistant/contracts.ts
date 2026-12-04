import type { assistantAnswer } from "@/schemas/assistant/answer";
import type { assistantPrior } from "@/schemas/assistant/prior";
import type { assistantStreamEvent } from "@/schemas/assistant/stream-event";
import type { z } from "zod";

export type AssistantAnswer = z.infer<typeof assistantAnswer>;

export type PriorTurn = z.output<typeof assistantPrior>[number];
export type AssistantStreamEvent = z.output<typeof assistantStreamEvent>;
