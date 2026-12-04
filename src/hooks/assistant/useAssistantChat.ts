"use client";

import { requestAssistantReply } from "@/services/assistant/client";
import { priorFromChat } from "@/services/assistant/context";
import { AssistantChatContext } from "@/providers/assistant/assistant-context";
import { useContext, useEffect, useRef } from "react";
import { useStore } from "zustand";

export function useAssistantChat(fallback: string) {
  const context = useContext(AssistantChatContext);
  if (!context) throw new Error("useAssistantChat requires AssistantProvider");
  const store = context;

  const question = useStore(store, (state) => state.question);
  const turns = useStore(store, (state) => state.turns);
  const request = useStore(store, (state) => state.request);
  const pendingQuestion = useStore(store, (state) => state.pendingQuestion);
  const cooldownUntil = useStore(store, (state) => state.cooldownUntil);
  const setQuestion = useStore(store, (state) => state.setQuestion);

  const active = useRef<AbortController | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    return () => {
      controller.abort();
      active.current = null;
      const state = store.getState();
      if (state.request === "sending") state.finishRequest();
    };
  }, [store]);

  useEffect(() => {
    if (!cooldownUntil) return;
    const resume = () =>
      store.getState().clearExpiredQuota(cooldownUntil, Date.now());
    const timer = window.setTimeout(
      resume,
      Math.max(0, cooldownUntil - Date.now()),
    );
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [cooldownUntil, store]);

  async function send(text: string, signal: AbortSignal) {
    let failed = false;
    try {
      const state = store.getState();
      if (signal.aborted) return;
      const response = await requestAssistantReply(
        text,
        priorFromChat(state.turns),
        signal,
        fallback,
      );
      if (signal.aborted) return;
      if (response.kind === "reply")
        state.addReply({ question: text, answer: response.value.answer });
      state.applyQuota(response.value, Date.now());
    } catch {
      failed = true;
    } finally {
      if (!signal.aborted) store.getState().finishRequest(failed);
    }
  }

  function ask(raw: string) {
    const text = raw.trim();
    const state = store.getState();
    const controller = active.current;
    if (!controller || !text || state.cooldownUntil)
      return false;
    if (!state.beginRequest(text)) return false;
    void send(text, controller.signal);
    return true;
  }

  return {
    question,
    turns,
    pendingQuestion,
    setQuestion,
    ask,
    handoff: cooldownUntil > 0,
    busy: request === "sending",
    failed: request === "error",
    isSending: () => store.getState().request === "sending",
  };
}
