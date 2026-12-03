export function isSameOriginRequest(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const target = new URL(request.url);
  const canonical = process.env.APP_BASE_URL;
  if (
    origin === target.origin ||
    (canonical && origin === new URL(canonical).origin)
  )
    return true;
  if (process.env.NODE_ENV !== "development" || !URL.canParse(origin))
    return false;
  const supplied = new URL(origin);
  const loopback = ["localhost", "127.0.0.1", "[::1]"];
  return (
    origin === supplied.origin &&
    supplied.protocol === target.protocol &&
    supplied.port === target.port &&
    loopback.includes(supplied.hostname) &&
    loopback.includes(target.hostname)
  );
}
