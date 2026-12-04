import type { LoginInput } from "@/types/auth/contracts";
import { APIError } from "better-auth/api";
import { eq, sql } from "drizzle-orm";
import { db } from "@/database/connection";
import { loginFailures } from "@/database/schema/auth/login-failure";
import { acceptAdminSession } from "./admin-sign-in";
import { bootstrapAdmin } from "./bootstrap";
import { getAuth } from "./config";

const scope = "better-auth";
const windowMs = 5 * 60 * 1000;

export async function signInWithPassword(
  input: LoginInput,
  requestHeaders: Headers,
) {
  const auth = getAuth();
  if (!auth) return false;
  const database = db();
  const now = Date.now();
  const expired = sql`${loginFailures.since} <= ${now - windowMs}`;
  // Reserve attempts before hashing and keep the window shared between web processes.
  const { count } = database
    .insert(loginFailures)
    .values({ scope, count: 1, since: now })
    .onConflictDoUpdate({
      target: loginFailures.scope,
      set: {
        count: sql`CASE WHEN ${expired} THEN 1 ELSE MIN(${loginFailures.count}+1, 13) END`,
        since: sql`CASE WHEN ${expired} THEN excluded.since ELSE ${loginFailures.since} END`,
      },
    })
    .returning({ count: loginFailures.count })
    .get()!;
  if (count > 12) return false;

  await bootstrapAdmin(input.username);
  try {
    const result = await auth.api.signInUsername({
      body: { ...input, rememberMe: true },
      headers: requestHeaders,
    });
    if (!result.token || !acceptAdminSession(result.token, result.user.id, requestHeaders))
      return false;
    database.delete(loginFailures).where(eq(loginFailures.scope, scope)).run();
    return true;
  } catch (error) {
    if (error instanceof APIError) return false;
    throw error;
  }
}

export async function signOutBrowser(requestHeaders: Headers) {
  const auth = getAuth();
  if (auth) await auth.api.signOut({ headers: requestHeaders });
}
