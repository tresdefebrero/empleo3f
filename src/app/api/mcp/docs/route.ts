import { sha256Hex } from "@/utils/crypto/sha256";
import { mcpDocs } from "@/services/mcp/portal";
const body = JSON.stringify(mcpDocs);
const etag = '"' + sha256Hex(body) + '"';
export function GET(request: Request) {
  const headers = {
    ETag: etag,
    "Cache-Control": "public, no-cache",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
  };
  const matches = request.headers
    .get("if-none-match")
    ?.split(",")
    .map((value) => value.trim().replace(/^W\//, ""));
  return matches?.some((value) => value === "*" || value === etag)
    ? new Response(null, { status: 304, headers })
    : new Response(body, { headers });
}
