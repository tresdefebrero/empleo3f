import { createMcpHandler } from "@modelcontextprotocol/server";
import { authenticateMcpToken } from "@/lib/mcp/mcp-tokens";
import { createPortalMcp } from "./catalog";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const handler = createMcpHandler(createPortalMcp, {
  maxRequestBodySize: 64 * 1024,
  legacy: "stateless",
});
async function handle(request: Request) {
  const reject = (status: number, extra?: Record<string, string>) =>
    new Response(null, {
      status,
      headers: { "Cache-Control": "private, no-store", ...extra },
    });
  const origin = request.headers.get("origin");
  if (
    origin !== null &&
    origin !== new URL(process.env.APP_BASE_URL || request.url).origin
  )
    return reject(403);
  const token = /^Bearer ([^\s,]+)$/i.exec(
    request.headers.get("authorization") ?? "",
  )?.[1];
  if (!token || !authenticateMcpToken(token))
    return reject(401, { "WWW-Authenticate": 'Bearer realm="Empleo 3F"' });
  const result = await handler.fetch(request);
  const headers = new Headers(result.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(result.body, { status: result.status, headers });
}
export { handle as POST, handle as GET, handle as DELETE };
