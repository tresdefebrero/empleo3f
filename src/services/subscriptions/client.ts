import { fetchJson, jsonBody } from "@/lib/api/client";
import { subscriptionReceipt } from "@/schemas/subscriptions/receipt";
import { subscriptionRequest } from "@/schemas/subscriptions/request";

export function requestSubscription(email: string, categories: string[], fallback: string) {
  return fetchJson(
    "/api/suscripciones",
    {
      method: "POST",
      ...jsonBody(subscriptionRequest.parse({ email, categories })),
    },
    subscriptionReceipt,
    fallback,
  );
}
