import { eq } from "drizzle-orm";
import { db } from "@/database/connection";
import { canUseAdminPanel } from "./admin-access";
import { authSchema } from "./auth-tables";
import { recordBrowserSession } from "./sessions";

export function acceptBrowserSession(token: string, requestHeaders: Headers, requireAdmin = false) {
  const database = db();
  const { user, session } = authSchema;
  const account = database.select({ role: user.role, banned: user.banned, viewerOnly: session.viewerOnly })
    .from(session).innerJoin(user, eq(user.id, session.userId)).where(eq(session.token, token)).get();
  const admin = account && !account.viewerOnly && canUseAdminPanel(account);
  if (!account || account.banned || (requireAdmin && !admin)) {
    database.delete(session).where(eq(session.token, token)).run();
    return false;
  }
  recordBrowserSession(token, requestHeaders);
  return admin ? "admin" : "viewer";
}
