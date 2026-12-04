import { eq } from "drizzle-orm";
import { signInEmail } from "@/schemas/auth/sign-in-email";
import { createHmac } from "node:crypto";
import { emailCodeDigits, emailCodeMinutes } from "@/constants/auth/email-otp";
import { municipalMailbox } from "@/schemas/auth/municipal-mailbox";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth/minimal";
import { admin, emailOTP, username } from "better-auth/plugins";
import { nextCookies } from "better-auth/next-js";
import { sessionSeconds } from "@/constants/admin/session";
import { db } from "@/database/connection";
import { usernameSchema } from "@/schemas/auth/username";
import { authSchema } from "./auth-tables";

function createAuth({ secret, baseURL }: { secret: string; baseURL: string }) {
  return betterAuth({
    secret,
    baseURL,
    telemetry: { enabled: false },
    database: drizzleAdapter(db(), { provider: "sqlite", schema: authSchema }),
    databaseHooks: {
      user: {
        create: {
          async before(user, context) {
            if (context?.path !== "/sign-in/email-otp") return;
            if (!user.emailVerified || !signInEmail.safeParse(user.email).success)
              return false;
            const role = municipalMailbox.safeParse(user.email).success ? "admin" : "user";
            return { data: { ...user, role } };
          },
        },
      },
      session: {
        create: {
          async before(session, context) {
            if (context?.path !== "/sign-in/email-otp") return;
            const user = db().select({ email: authSchema.user.email }).from(authSchema.user)
              .where(eq(authSchema.user.id, session.userId)).get();
            if (!user) return false;
            return { data: { ...session, viewerOnly: !municipalMailbox.safeParse(user.email).success } };
          },
        },
      },
    },
    emailAndPassword: {
      enabled: true,
      disableSignUp: true,
      minPasswordLength: 16,
      maxPasswordLength: 256,
    },
    session: {
      additionalFields: { viewerOnly: { type: "boolean", input: false, defaultValue: false } },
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
      emailOTP({
        otpLength: emailCodeDigits,
        expiresIn: emailCodeMinutes * 60,
        allowedAttempts: 5,
        storeOTP: {
          hash: async (otp) => createHmac("sha256", secret).update("municipal-code:" + otp).digest("hex"),
        },
        async sendVerificationOTP() {
          // Only the mail worker issues codes, through Better Auth's server-only API.
          throw new Error("Sign-in codes require the mail worker");
        },
      }),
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
