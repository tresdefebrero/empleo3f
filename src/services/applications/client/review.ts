import { ApiResponseError, decodeJson, jsonBody } from "@/lib/api/client";
import { applicationResponse } from "@/schemas/applications/detail";
import { reviewRequest } from "@/schemas/applications/review-request";
import { reviewResponse } from "@/schemas/applications/review-response";
import type { ReviewMessages } from "@/types/applications/review-ui";

function endpoint(id: string) {
  return "/api/admin/postulaciones/" + encodeURIComponent(id);
}

export async function fetchApplicationDetail(
  id: string,
  full: boolean,
  signal: AbortSignal,
  messages: ReviewMessages,
) {
  const response = await fetch(endpoint(id) + (full ? "?details=1" : ""), {
    cache: "no-store",
    signal,
  });
  return decodeJson(response, applicationResponse, response.status === 401 ? messages.expired : messages.failed);
}

export async function requestApplicationReview(id: string, reviewed: boolean, messages: ReviewMessages) {
  const response = await fetch(endpoint(id), {
    method: "POST",
    ...jsonBody(reviewRequest.parse({ reviewed })),
  });
  return decodeJson(response, reviewResponse, response.status === 401 ? messages.expired : messages.failed);
}

export async function fetchApplicationCv(url: string, failed: string, empty: string) {
  const response = await fetch(url, { cache: "no-store" });
  if (response.status !== 200 ||
      !response.headers.get("content-type")?.toLowerCase().includes("application/pdf"))
    throw new ApiResponseError(failed);
  const file = await response.blob();
  if (!file.size) throw new ApiResponseError(empty);
  return file;
}
