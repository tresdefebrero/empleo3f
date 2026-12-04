import { eq } from "drizzle-orm";
import { db } from "@/database/connection";
import { canUseAdminPanel } from "./admin-access";
import { authSchema } from "./auth-tables";
import { recordBrowserSession } from "./sessions";

export function acceptAdminSession(token: string, userId: string, requestHeaders: Headers) {
  const database = db();

  const { user, session } = authSchema;
  const signedInUser = database
    .select({ role: user.role, banned: user.banned })
    .from(user)
    .where(eq(user.id, userId))
    .get();
  if (!signedInUser || !canUseAdminPanel(signedInUser)) {
    database.delete(session).where(eq(session.token, token)).run();
    return false;
  }

  recordBrowserSession(token, requestHeaders);
  return true;
}
