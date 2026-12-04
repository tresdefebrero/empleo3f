import { decodeJson, jsonBody } from "@/lib/api/client";
import { assistantStreamType } from "@/constants/assistant/stream";
import { assistantQuestion } from "@/schemas/assistant/question";
import { assistantQuota } from "@/schemas/assistant/quota";
import { assistantReply } from "@/schemas/assistant/reply";
import { assistantStreamEvent } from "@/schemas/assistant/stream-event";
import type { PriorTurn } from "@/types/assistant/contracts";

const endpoint = "/api/asistente";

async function readReply(response: Response, fallback: string) {
  if (!response.ok || !response.headers.get("content-type")?.includes(assistantStreamType))
    return decodeJson(response, assistantReply, fallback);
  const reader = response.body?.pipeThrough(new TextDecoderStream()).getReader();
  if (!reader) throw new Error(fallback);
  let buffer = "";
  let text = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) throw new Error(fallback);
      buffer += value;
      const lines = buffer.split("\n");
      buffer = lines.pop() ?? "";
      for (const line of lines) {
        const event = assistantStreamEvent.parse(JSON.parse(line));
        if (event.kind === "error") throw new Error(fallback);
        if (event.kind === "text") text += event.delta;
        if (event.kind === "reply")
          return { ...event.value, answer: { ...event.value.answer, text } };
      }
    }
  } finally {
    await reader.cancel().catch(() => {});
  }
}

export async function requestAssistantReply(
  question: string,
  prior: PriorTurn[],
  signal: AbortSignal,
  fallback: string,
) {
  const payload = jsonBody(assistantQuestion.parse({ question, prior }));
  const headers = new Headers(payload.headers);
  headers.set("Accept", assistantStreamType);
  const response = await fetch(endpoint, {
    method: "POST",
    signal,
    body: payload.body,
    headers,
  });
  if (response.status === 429)
    return { kind: "quota", value: assistantQuota.parse(await response.json()) } as const;
  return { kind: "reply", value: await readReply(response, fallback) } as const;
}
