import type { z } from "zod";
import { errorResponse } from "@/schemas/api/error-response";

export class ApiResponseError extends Error {
  constructor(
    message: string,
    public readonly status = 0,
  ) {
    super(message);
  }
}

export async function decodeJson<T extends z.ZodType>(
  response: Response,
  schema: T,
  fallback: string,
): Promise<z.output<T>> {
  const body: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const error = errorResponse.safeParse(body);
    throw new ApiResponseError(
      error.success ? error.data.error : fallback,
      response.status,
    );
  }
  const result = schema.safeParse(body);
  if (!result.success) throw new ApiResponseError(fallback, response.status);
  return result.data;
}

export function apiMessage(error: unknown, fallback: string) {
  return error instanceof ApiResponseError ? error.message : fallback;
}

export async function fetchJson<T extends z.ZodType>(
  url: string,
  init: RequestInit,
  schema: T,
  fallback: string,
): Promise<z.output<T>> {
  return decodeJson(await fetch(url, init), schema, fallback);
}

export function jsonBody(data: unknown): Pick<RequestInit, "body" | "headers"> {
  return {
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  };
}
