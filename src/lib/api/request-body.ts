export async function readRequestBody(
  request: Request,
  maxBytes: number,
  consume: (chunk: Uint8Array) => void,
): Promise<"read" | "empty" | "tooLarge"> {
  if (Number(request.headers.get("content-length")) > maxBytes)
    return "tooLarge";
  if (!request.body) return "empty";

  const reader = request.body.getReader();
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) return "read";
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel().catch(() => {});
        return "tooLarge";
      }
      consume(value);
    }
  } finally {
    reader.releaseLock();
  }
}
