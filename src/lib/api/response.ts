export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "X-Content-Type-Options": "nosniff",
};

export function apiJson(data: unknown, status = 200, extra?: HeadersInit) {
  const headers = new Headers(extra);
  for (const [key, value] of Object.entries(privateHeaders))
    headers.set(key, value);
  return Response.json(data, { status, headers });
}

export function apiError(error: string, status: number, headers?: HeadersInit) {
  return apiJson({ error }, status, headers);
}

export function apiRateLimited(error: string, delay: number) {
  return apiError(error, 429, { "Retry-After": String(delay) });
}

export function apiData<T extends import("zod").ZodType>(
  schema: T,
  data: import("zod").input<T>,
  status = 200,
  headers?: HeadersInit,
) {
  return apiJson(schema.parse(data), status, headers);
}
