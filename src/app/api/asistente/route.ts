import { readJson } from "@/lib/api/request";
import { publicRequestError } from "@/lib/api/public-request";
import { apiJson, privateHeaders } from "@/lib/api/response";
import { assistantQuestion } from "@/schemas/assistant/question";
import { assistantReady } from "@/schemas/assistant/readiness";
import { assistantReply } from "@/schemas/assistant/reply";
import { apiTranslator } from "@/i18n/messages";
import { readPrior } from "@/services/assistant/context";
import { ask } from "@/services/assistant/assistant";
import { assistantStreamType } from "@/constants/assistant/stream";
import { whatsapp } from "@/constants/office";
import { listJobs } from "@/services/offers/queries";
import type { AssistantStreamEvent } from "@/types/assistant/contracts";

export const runtime = "nodejs";
const available = { handoff: false, retryAfterMs: 0 };

export function GET(request: Request) {
  const blocked = publicRequestError(request, "assistantSession");
  return blocked ?? apiJson(assistantReady.parse({ ready: true, ...available }));
}

export async function POST(request: Request) {
  const t = apiTranslator("assistant");
  const blocked = publicRequestError(request, "assistant", (delay) =>
    apiJson(
      { whatsapp, handoff: true, retryAfterMs: delay * 1000 },
      429,
      { "Retry-After": String(delay) },
    ),
  );
  if (blocked) return blocked;
  const body = await readJson(request, assistantQuestion, {
    validationMessage: t("invalidQuestion"),
  });
  if (body.response) return body.response;
  const jobs = listJobs();
  const prior = readPrior(body.data.prior, new Set(jobs.map((job) => job.id)));
  if (prior === null) return apiJson({ error: t("invalidContext") }, 400);

  const reply = async (signal: AbortSignal) =>
    assistantReply.parse({
      ...available,
      answer: await ask(body.data.question, jobs, prior, signal),
    });
  if (!request.headers.get("accept")?.includes(assistantStreamType))
    return apiJson(await reply(request.signal));

  const encoder = new TextEncoder();
  const cancellation = new AbortController();
  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: AssistantStreamEvent) =>
        controller.enqueue(encoder.encode(JSON.stringify(event) + "\n"));
      send({ kind: "working" });
      const signal = AbortSignal.any([request.signal, cancellation.signal]);
      void reply(signal)
        .then(
          ({ answer: { text, ...answer }, ...status }) => {
            if (signal.aborted) return;
            for (const delta of text.match(/.{1,48}/gsu) ?? [])
              send({ kind: "text", delta });
            send({ kind: "reply", value: { ...status, answer } });
          },
          () => { if (!signal.aborted) send({ kind: "error" }); },
        )
        .finally(() => { if (!cancellation.signal.aborted) controller.close(); });
    },
    cancel() {
      cancellation.abort();
    },
  });
  return new Response(stream, {
    headers: {
      ...privateHeaders,
      "Content-Type": assistantStreamType + "; charset=utf-8",
      "X-Accel-Buffering": "no",
    },
  });
}
