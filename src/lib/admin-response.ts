export class AdminResponseError extends Error {}

export async function readAdminResponse<T>(
  response: Response,
  fallback: string,
): Promise<T> {
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new AdminResponseError(
      typeof body?.error === "string" && body.error ? body.error : fallback,
    );
  }
  return response.json();
}

export function responseMessage(error: unknown, fallback: string) {
  return error instanceof AdminResponseError ? error.message : fallback;
}
