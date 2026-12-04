import { createMcpHandler } from "@modelcontextprotocol/server";
import { authenticateMcpToken } from "@/services/mcp/credentials";
import { mcpAdminIdentity } from "@/schemas/mcp/identity";
import { createPortalMcp } from "@/services/mcp/portal";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const handler = createMcpHandler(
  ({ authInfo }) => {
    const admin = mcpAdminIdentity.safeParse(authInfo?.extra?.admin);
    return createPortalMcp(
      admin.success && authInfo?.scopes.includes("admin")
        ? admin.data
        : undefined,
    );
  },
  {
    maxRequestBodySize: 64 * 1024,
    legacy: "stateless",
  },
);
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
  const identity = token ? authenticateMcpToken(token) : null;
  if (!token || !identity)
    return reject(401, { "WWW-Authenticate": 'Bearer realm="Empleo 3F"' });
  const result = await handler.fetch(request, {
    authInfo: {
      token,
      clientId: identity.tokenId,
      scopes: identity.scope === "admin" ? ["read", "admin"] : ["read"],
      expiresAt: Math.floor(identity.expiresAt / 1000),
      extra: identity.scope === "admin" ? { admin: identity } : undefined,
    },
  });
  const headers = new Headers(result.headers);
  headers.set("Cache-Control", "private, no-store");
  headers.set("X-Content-Type-Options", "nosniff");
  return new Response(result.body, { status: result.status, headers });
}
export { handle as POST, handle as GET, handle as DELETE };
