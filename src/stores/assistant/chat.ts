import { windowMs } from "@/constants/assistant/quota";
import type { AssistantChatState } from "@/types/assistant/client";
import { createStore } from "zustand/vanilla";

export function createAssistantChatStore() {
  return createStore<AssistantChatState>()((set, get) => ({
    question: "",
    turns: [],
    request: "idle",
    cooldownUntil: 0,

    setQuestion: (question) => set({ question }),
    beginRequest: () => {
      if (get().request === "sending") return false;
      set({ request: "sending" });
      return true;
    },
    finishRequest: (failed) => set({ request: failed ? "error" : "idle" }),
    addReply: (turn) =>
      set(({ question, turns }) => ({
        question: question.trim() === turn.question ? "" : question,
        turns: [...turns, turn],
      })),
    applyQuota: ({ handoff, retryAfterMs }, now) => {
      const delay =
        handoff && Number.isFinite(retryAfterMs)
          ? Math.max(0, Math.min(windowMs, retryAfterMs))
          : 0;
      set({ cooldownUntil: delay ? now + delay : 0 });
    },
    clearExpiredQuota: (deadline, now) => {
      if (now >= deadline && get().cooldownUntil === deadline)
        set({ cooldownUntil: 0 });
    },
  }));
}
