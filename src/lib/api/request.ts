import { apiTranslator } from "@/i18n/messages";
import { isSameOriginRequest } from "@/lib/api/request-origin";
import type { z } from "zod";
import { apiError, apiJson } from "./response";

const t = apiTranslator("api");
export function crossSite(request: Request) {
  const origin = request.headers.get("origin");
  return (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (origin !== null && !isSameOriginRequest(request))
  );
}

export async function readJson<T extends z.ZodType>(
  request: Request,
  schema: T,
  {
    maxBytes = 16 * 1024,
    validationMessage = t("invalidInput"),
    reportFields = false,
    messages = {},
  }: {
    maxBytes?: number;
    validationMessage?: string;
    reportFields?: boolean;
    messages?: {
      mediaType?: string;
      empty?: string;
      tooLarge?: string;
      malformed?: string;
    };
  } = {},
): Promise<
  { data: z.output<T>; response?: never } | { data?: never; response: Response }
> {
  const mediaType = request.headers
    .get("content-type")
    ?.split(";")[0]
    .trim()
    .toLowerCase();
  if (mediaType !== "application/json")
    return { response: apiError(messages.mediaType ?? t("jsonRequired"), 415) };
  if (Number(request.headers.get("content-length")) > maxBytes)
    return { response: apiError(messages.tooLarge ?? t("tooLarge"), 413) };
  if (!request.body)
    return { response: apiError(messages.empty ?? t("invalidJson"), 400) };

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  let raw = "";
  let value: unknown;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => {});
        return { response: apiError(messages.tooLarge ?? t("tooLarge"), 413) };
      }
      raw += decoder.decode(value, { stream: true });
    }
    value = JSON.parse(raw + decoder.decode());
  } catch {
    return { response: apiError(messages.malformed ?? t("invalidJson"), 400) };
  } finally {
    reader.releaseLock();
  }
  const parsed = schema.safeParse(value);
  if (!parsed.success) {
    const error = validationMessage;
    return {
      response: reportFields
        ? apiJson(
            {
              error,
              fields: parsed.error.issues.map((issue) => issue.path.join(".")),
            },
            400,
          )
        : apiError(error, 400),
    };
  }
  return { data: parsed.data };
}
