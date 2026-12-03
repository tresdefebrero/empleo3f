export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const canonical = process.env.APP_BASE_URL;
  return (
    origin === new URL(request.url).origin ||
    Boolean(canonical && origin === new URL(canonical).origin)
  );
}
