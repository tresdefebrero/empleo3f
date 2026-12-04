import { apiTranslator } from "@/i18n/messages";
import type { z } from "zod";
import { readRequestBody } from "./request-body";
import { apiError, apiJson } from "./response";

const t = apiTranslator("api");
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
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let raw = "";
  let value: unknown;
  try {
    const result = await readRequestBody(request, maxBytes, (chunk) => {
      raw += decoder.decode(chunk, { stream: true });
    });
    if (result === "tooLarge")
      return { response: apiError(messages.tooLarge ?? t("tooLarge"), 413) };
    if (result === "empty")
      return { response: apiError(messages.empty ?? t("invalidJson"), 400) };
    value = JSON.parse(raw + decoder.decode());
  } catch {
    return { response: apiError(messages.malformed ?? t("invalidJson"), 400) };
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
