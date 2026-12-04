import { apiTranslator } from "@/i18n/messages";
import { retryAfter } from "@/services/rate-limits/requests";
import type { RateLimitScope } from "@/types/api/rate-limit";
import { isSameOriginRequest } from "./request-origin";
import { apiError, apiRateLimited } from "./response";

const t = apiTranslator("api");

export function publicRequestError(
  request: Request,
  scope: RateLimitScope,
  onRateLimit = (delay: number) => apiRateLimited(t("rateLimited"), delay),
) {
  if (
    request.headers.get("sec-fetch-site") === "cross-site" ||
    (request.headers.has("origin") && !isSameOriginRequest(request))
  )
    return apiError(t("invalidOrigin"), 403);

  const delay = retryAfter(request, scope);
  return delay ? onRateLimit(delay) : null;
}
