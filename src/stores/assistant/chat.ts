import { windowMs } from "@/constants/assistant/quota";
import type { AssistantChatState } from "@/types/assistant/client";
import { createStore } from "zustand/vanilla";

export function createAssistantChatStore() {
  return createStore<AssistantChatState>()((set, get) => ({
    question: "",
    turns: [],
    request: "idle",
    pendingQuestion: "",
    cooldownUntil: 0,

    setQuestion: (question) => set({ question }),
    beginRequest: (question) => {
      if (get().request === "sending") return false;
      set((state) => ({
        request: "sending",
        pendingQuestion: question,
        question: state.question.trim() === question ? "" : state.question,
      }));
      return true;
    },
    finishRequest: (failed) => set(({ question, pendingQuestion }) => ({
      request: failed ? "error" : "idle",
      pendingQuestion: "",
      question: question || pendingQuestion,
    })),
    addReply: (turn) =>
      set(({ turns }) => ({
        pendingQuestion: "",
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
