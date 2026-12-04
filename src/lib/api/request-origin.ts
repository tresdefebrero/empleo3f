export function isSameOriginRequest(
  request: Request,
  { canonicalInProduction = false } = {},
) {
  const origin = request.headers.get("origin");
  if (!origin || !URL.canParse(origin) || new URL(origin).origin !== origin)
    return false;
  const target = new URL(request.url);
  const value = process.env.APP_BASE_URL;
  const canonical = value && URL.canParse(value) ? new URL(value).origin : null;
  if (canonicalInProduction && process.env.NODE_ENV === "production")
    return origin === canonical;
  if (origin === target.origin || origin === canonical) return true;
  if (process.env.NODE_ENV !== "development") return false;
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
