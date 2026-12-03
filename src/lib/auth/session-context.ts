import { createHash, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";

type HeadersLike = Pick<Headers, "get">;
export type SessionContext = {
  agent: string | null;
  ip: string | null;
  location: string | null;
};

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

export function deviceLabel(agent: string | null) {
  if (!agent) return "Dispositivo sin identificar";
  const browser = /Edg(?:A|iOS)?\//i.test(agent)
    ? "Edge"
    : /(?:OPR|Opera)\//i.test(agent)
      ? "Opera"
      : /(?:Firefox|FxiOS)\//i.test(agent)
        ? "Firefox"
        : /(?:Chrome|CriOS)\//i.test(agent)
          ? "Chrome"
          : /Safari\//i.test(agent)
            ? "Safari"
            : "Navegador sin identificar";
  const os = /iPad/i.test(agent)
    ? "iPadOS"
    : /iPhone|iPod/i.test(agent)
      ? "iOS"
      : /Android/i.test(agent)
        ? "Android"
        : /CrOS/i.test(agent)
          ? "ChromeOS"
          : /Windows/i.test(agent)
            ? "Windows"
            : /Mac OS X|Macintosh/i.test(agent)
              ? "macOS"
              : /Linux/i.test(agent)
                ? "Linux"
                : null;
  return os ? browser + " · " + os : browser;
}
