import { z } from "zod";
import { assistantAnswer } from "./answer";
import { assistantReply } from "./reply";

export const assistantStreamEvent = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("working") }),
  z.object({ kind: z.literal("text"), delta: z.string().min(1) }),
  z.object({
    kind: z.literal("reply"),
    value: assistantReply.extend({ answer: assistantAnswer.omit({ text: true }) }),
  }),
  z.object({ kind: z.literal("error") }),
]);
