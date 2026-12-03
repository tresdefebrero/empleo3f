import type { assistantQuota } from "@/schemas/assistant/quota";
import type { z } from "zod";
import type { AssistantAnswer } from "./contracts";

export type AssistantQuota = z.output<typeof assistantQuota>;

export type AssistantTurn = {
  question: string;
  answer: AssistantAnswer;
};

export type AssistantChatState = {
  question: string;
  turns: AssistantTurn[];
  request: "idle" | "sending" | "error";
  cooldownUntil: number;
  setQuestion: (question: string) => void;
  beginRequest: () => boolean;
  finishRequest: (failed?: boolean) => void;
  addReply: (turn: AssistantTurn) => void;
  applyQuota: (quota: AssistantQuota, now: number) => void;
  clearExpiredQuota: (deadline: number, now: number) => void;
};

export type AssistantProps = {
  compact?: boolean;
  focusRequest?: number;
};

export type SuggestedQuestionsProps = {
  items: readonly string[];
  busy: boolean;
  onAsk: (question: string) => void;
};

export type AssistantAnswerProps = {
  answer: AssistantAnswer;
};

export type CopyDetail = NonNullable<AssistantAnswer["copies"]>[number];

export type AssistantSession = {
  signal: AbortSignal;
  ready: Promise<void>;
};

export type AssistantBubbleHint = "greeting" | "invitation" | null;
