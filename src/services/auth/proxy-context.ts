import type { HeadersLike, SessionContext } from "@/types/auth/session-context";
import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

export function sessionContext(headers: HeadersLike): SessionContext {
  const secret = process.env.ADMIN_SESSION_PROXY_SECRET;
  const proof = headers.get("x-empleo-proxy-key");
  const hash = (value: string) => createHash("sha256").update(value).digest();
  const trusted =
    !!secret &&
    secret.length >= 32 &&
    !!proof &&
    proof.length === secret.length &&
    timingSafeEqual(hash(proof), hash(secret));
  const ip = trusted ? headers.get("x-empleo-client-ip")?.trim() : null;
  const location = trusted
    ? headers.get("x-empleo-client-location")?.trim()
    : null;
  return {
    agent: headers.get("user-agent")?.slice(0, 512) || null,
    ip: ip && isIP(ip) ? ip : null,
    location:
      location && location.length <= 120 && !/[\x00-\x1F\x7F]/.test(location)
        ? location
        : null,
  };
}
