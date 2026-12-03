import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth/minimal";
import { admin, username } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { sessionSeconds } from "@/constants/admin/session";
import { db } from "@/services/database/connection";
import { usernameSchema } from "@/schemas/auth/username";
import { authSchema } from "./auth-tables";

function createAuth({ secret, baseURL }: { secret: string; baseURL: string }) {
  return betterAuth({
    secret,
    baseURL,
    telemetry: { enabled: false },
    database: drizzleAdapter(db(), { provider: "sqlite", schema: authSchema }),
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 16,
      maxPasswordLength: 256,
    },
    session: {
      expiresIn: sessionSeconds,
      disableSessionRefresh: true,
      cookieCache: { enabled: false },
    },
    advanced: {
      cookiePrefix: "empleo3f",
      useSecureCookies: new URL(baseURL).protocol === "https:",
      defaultCookieAttributes: { sameSite: "strict" },
      ipAddress: { disableIpTracking: true },
    },
    plugins: [
      username({
        minUsernameLength: 1,
        maxUsernameLength: 100,
        usernameNormalization: false,
        usernameValidator: (value) => usernameSchema.safeParse(value).success,
      }),
      admin({ defaultRole: "user" }),
      nextCookies(),
    ],
  });
}

let auth: ReturnType<typeof createAuth> | undefined;

export function getAuth() {
  if (auth) return auth;
  const secret = process.env.BETTER_AUTH_SECRET;
  const base = process.env.APP_BASE_URL;
  if (!secret || secret.length < 32 || !base || !URL.canParse(base))
    return null;
  const url = new URL(base);
  if (
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password
  )
    return null;
  if (process.env.NODE_ENV === "production" && url.protocol !== "https:")
    return null;
  auth = createAuth({ secret, baseURL: url.origin });
  return auth;
}
