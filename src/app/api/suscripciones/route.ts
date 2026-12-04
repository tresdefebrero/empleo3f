import { apiTranslator } from "@/i18n/messages";
import { db } from "@/database/connection";
import { readJson } from "@/lib/api/request";
import { publicRequestError } from "@/lib/api/public-request";
import { apiData, apiError } from "@/lib/api/response";
import {
  subscriptionEnvelope,
  subscriptionRequest,
} from "@/schemas/subscriptions/request";
import { subscriptionReceipt } from "@/schemas/subscriptions/receipt";
import { subscribe } from "@/services/subscriptions/subscriber";

export const runtime = "nodejs";
const t = apiTranslator("subscription");

export async function POST(request: Request) {
  const blocked = publicRequestError(request, "subscription");
  if (blocked) return blocked;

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
