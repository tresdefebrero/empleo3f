import { apiTranslator } from "@/i18n/messages";
import { db } from "@/services/database/connection";
import { crossSite, readJson } from "@/lib/api/request";
import { retryAfter } from "@/services/rate-limits/requests";
import { apiData, apiError } from "@/lib/api/response";
import {
  subscriptionEnvelope,
  subscriptionRequest,
} from "@/schemas/subscriptions/request";
import { subscriptionReceipt } from "@/schemas/subscriptions/receipt";
import { subscribe } from "@/services/subscriptions/subscriptions";

export const runtime = "nodejs";
const t = apiTranslator("subscription");
const api = apiTranslator("api");

export async function POST(request: Request) {
  if (crossSite(request)) return apiError(api("invalidOrigin"), 403);
  const delay = retryAfter(request, "subscription");
  if (delay)
    return apiError(api("rateLimited"), 429, { "Retry-After": String(delay) });

  const body = await readJson(request, subscriptionEnvelope);
  if (body.response) return body.response;
  const email = subscriptionRequest.shape.email.safeParse(body.data.email);
  if (!email.success) return apiError(t("invalidEmail"), 400);
  const categories = subscriptionRequest.shape.categories.safeParse(
    body.data.categories,
  );
  if (!categories.success) return apiError(t("invalidSectors"), 400);
  subscribe(db(), email.data, Date.now(), categories.data);
  return apiData(subscriptionReceipt, { message: t("queued") }, 202);
}
