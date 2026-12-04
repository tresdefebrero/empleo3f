import { decodeJson, fetchJson, jsonBody } from "@/lib/api/client";
import { assistantQuestion } from "@/schemas/assistant/question";
import { assistantQuota } from "@/schemas/assistant/quota";
import { assistantReady } from "@/schemas/assistant/readiness";
import { assistantReply } from "@/schemas/assistant/reply";
import type { PriorTurn } from "@/types/assistant/contracts";

const endpoint = "/api/asistente";

export function requestAssistantReadiness(signal: AbortSignal, fallback: string) {
  return fetchJson(endpoint, { cache: "no-store", signal }, assistantReady, fallback);
}

export async function requestAssistantReply(
  question: string,
  prior: PriorTurn[],
  signal: AbortSignal,
  fallback: string,
) {
  const response = await fetch(endpoint, {
    method: "POST",
    signal,
    ...jsonBody(assistantQuestion.parse({ question, prior })),
  });
  if (response.status === 429)
    return { kind: "quota", value: assistantQuota.parse(await response.json()) } as const;
  return { kind: "reply", value: await decodeJson(response, assistantReply, fallback) } as const;
}
