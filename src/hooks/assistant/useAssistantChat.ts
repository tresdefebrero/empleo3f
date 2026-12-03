"use client";

import { suggestions } from "@/constants/assistant/questions";
import { decodeJson, fetchJson, jsonBody } from "@/lib/api/client";
import { priorFromChat } from "@/lib/assistant/assistant-context";
import { AssistantChatContext } from "@/providers/assistant/assistant-context";
import { assistantQuestion } from "@/schemas/assistant/question";
import { assistantQuota } from "@/schemas/assistant/quota";
import { assistantReady } from "@/schemas/assistant/readiness";
import { assistantReply } from "@/schemas/assistant/reply";
import type { AssistantSession } from "@/types/assistant/client";
import { useCallback, useContext, useEffect, useRef } from "react";
import { useStore } from "zustand";

const endpoint = "/api/asistente";

export function useAssistantChat(fallback: string) {
  const context = useContext(AssistantChatContext);
  if (!context) throw new Error("useAssistantChat requires AssistantProvider");
  const store = context;

  const question = useStore(store, (state) => state.question);
  const turns = useStore(store, (state) => state.turns);
  const request = useStore(store, (state) => state.request);
  const cooldownUntil = useStore(store, (state) => state.cooldownUntil);
  const setQuestion = useStore(store, (state) => state.setQuestion);

  const active = useRef<AbortController | null>(null);
  const session = useRef<AssistantSession | null>(null);

  const initialize = useCallback(
    (signal: AbortSignal) => {
      if (session.current?.signal === signal) return session.current.ready;
      const ready = fetchJson(
        endpoint,
        { cache: "no-store", signal },
        assistantReady,
        fallback,
      )
        .then((quota) => {
          if (!signal.aborted) store.getState().applyQuota(quota, Date.now());
        })
        .catch((error: unknown) => {
          if (session.current?.signal === signal) session.current = null;
          throw error;
        });
      session.current = { signal, ready };
      return ready;
    },
    [fallback, store],
  );

  useEffect(() => {
    const controller = new AbortController();
    active.current = controller;
    void initialize(controller.signal).catch(() => {});
    return () => {
      controller.abort();
      active.current = null;
      const state = store.getState();
      if (state.request === "sending") state.finishRequest();
    };
  }, [initialize, store]);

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

  async function send(text: string, suggested: boolean, signal: AbortSignal) {
    let failed = false;
    try {
      await initialize(signal);
      const state = store.getState();
      if (signal.aborted || (state.cooldownUntil > Date.now() && !suggested))
        return;
      const response = await fetch(endpoint, {
        method: "POST",
        signal,
        ...jsonBody(
          assistantQuestion.parse({
            question: text,
            prior: priorFromChat(state.turns),
          }),
        ),
      });
      if (response.status === 429) {
        const quota = assistantQuota.parse(await response.json());
        if (!signal.aborted) state.applyQuota(quota, Date.now());
        return;
      }
      const reply = await decodeJson(response, assistantReply, fallback);
      if (signal.aborted) return;
      state.addReply({ question: text, answer: reply.answer });
      state.applyQuota(reply, Date.now());
    } catch {
      failed = true;
    } finally {
      if (!signal.aborted) store.getState().finishRequest(failed);
    }
  }

  function ask(raw: string) {
    const text = raw.trim();
    const suggested = suggestions.some((item) => item === text);
    const state = store.getState();
    const controller = active.current;
    if (!controller || !text || (state.cooldownUntil && !suggested))
      return false;
    if (!state.beginRequest()) return false;
    void send(text, suggested, controller.signal);
    return true;
  }

  return {
    question,
    turns,
    setQuestion,
    ask,
    handoff: cooldownUntil > 0,
    busy: request === "sending",
    failed: request === "error",
    isSending: () => store.getState().request === "sending",
  };
}
