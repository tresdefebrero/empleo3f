import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "@/database/connection";
import { authUsers } from "@/database/schema/auth/user";
import { signInEmail } from "@/schemas/auth/sign-in-email";
import { emailCode } from "@/schemas/auth/email-code";
import { retryAfter } from "@/services/rate-limits/requests";

import { acceptBrowserSession } from "./admin-sign-in";
import { queueSignInCode } from "./code-delivery";
import { getAuth } from "./config";

function eligibleMailbox(email: string) {
  const user = db().select({ banned: authUsers.banned })
    .from(authUsers).where(eq(authUsers.email, email)).get();
  return !user?.banned;
}

export function requestEmailSignIn(address: unknown, headers: Headers) {
  const parsed = signInEmail.safeParse(address);
  if (!parsed.success) return { error: "municipalMailbox" } as const;
  const email = parsed.data;
  if (!getAuth() || retryAfter({ headers }, "municipalCodeSend", {
    address: email, bucket: { limit: 3, seconds: 600 },
  })) return { error: "municipalCodeRequest" } as const;
  if (eligibleMailbox(email)) queueSignInCode(db(), email);
  return { email } as const;
}

export async function signInWithEmailCode(input: unknown, headers: Headers) {
  const parsed = emailCode.safeParse(input);
  const auth = getAuth();
  if (!parsed.success || !auth) return false;
  const { email, code } = parsed.data;
  if (retryAfter({ headers }, "municipalCodeVerify", {
    address: email, bucket: { limit: 10, seconds: 600 },
  }) || !eligibleMailbox(email)) return false;
  try {
    const result = await auth.api.signInEmailOTP({
      body: { email, otp: code, name: email.split("@")[0] },
      headers,
    });
    return acceptBrowserSession(result.token, headers);
  } catch (error) {
    if (error instanceof APIError) return false;
    throw error;
  }
}
