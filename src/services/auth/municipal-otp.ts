import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { db } from "@/database/connection";
import { authUsers } from "@/database/schema/auth/user";
import { municipalMailbox } from "@/schemas/auth/municipal-mailbox";
import { municipalCode } from "@/schemas/auth/municipal-code";
import { retryAfter } from "@/services/rate-limits/requests";
import { canUseAdminPanel } from "./admin-access";
import { acceptAdminSession } from "./admin-sign-in";
import { queueMunicipalCode } from "./code-delivery";
import { getAuth } from "./config";

function eligibleMailbox(email: string) {
  const user = db().select({ role: authUsers.role, banned: authUsers.banned })
    .from(authUsers).where(eq(authUsers.email, email)).get();
  return !user || canUseAdminPanel(user);
}

export function requestMunicipalSignIn(address: unknown, headers: Headers) {
  const parsed = municipalMailbox.safeParse(address);
  if (!parsed.success) return { error: "municipalMailbox" } as const;
  const email = parsed.data;
  if (!getAuth() || retryAfter({ headers }, "municipalCodeSend", {
    address: email, bucket: { limit: 3, seconds: 600 },
  })) return { error: "municipalCodeRequest" } as const;
  if (eligibleMailbox(email)) queueMunicipalCode(db(), email);
  return { email } as const;
}

export async function signInWithMunicipalCode(input: unknown, headers: Headers) {
  const parsed = municipalCode.safeParse(input);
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
    return acceptAdminSession(result.token, result.user.id, headers);
  } catch (error) {
    if (error instanceof APIError) return false;
    throw error;
  }
}
