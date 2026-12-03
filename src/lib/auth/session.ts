import { and, desc, eq, gt, lt, or, isNull } from "drizzle-orm";
import { db } from "@/lib/data/db";
import {
  deviceLabel,
  sessionContext,
} from "@/lib/auth/admin-session-inventory";
import { authSchema } from "./schema";
import { getAuth } from "./config";

export type AdminIdentity = {
  username: string;
  userId: string;
  sessionId: string;
};

export async function adminAccess(requestHeaders: Headers) {
  const auth = getAuth();
  if (!auth) return { status: 503 } as const;
  const identity = await auth.api.getSession({ headers: requestHeaders });
  if (!identity) return { status: 401 } as const;
  const { user, session } = identity;
  if (
    session.impersonatedBy ||
    user.banned ||
    !(user.role ?? "").split(",").includes("admin")
  )
    return { status: 403 } as const;
  const admin: AdminIdentity = {
    username: user.username ?? user.id,
    userId: user.id,
    sessionId: session.id,
  };
  const table = authSchema.session;
  const now = new Date();
  db()
    .update(table)
    .set({ lastSeen: now })
    .where(
      and(
        eq(table.id, session.id),
        or(
          isNull(table.lastSeen),
          lt(table.lastSeen, new Date(now.getTime() - 60_000)),
        ),
      ),
    )
    .run();
  return { admin, status: 200 } as const;
}

export function recordBrowserSession(
  sessionToken: string,
  requestHeaders: Headers,
) {
  const { agent, ip, location } = sessionContext(requestHeaders);
  const table = authSchema.session;
  db()
    .update(table)
    .set({
      userAgent: agent,
      ipAddress: ip,
      clientLocation: location,
      lastSeen: new Date(),
    })
    .where(eq(table.token, sessionToken))
    .run();
}

export function browserSessions(admin: AdminIdentity) {
  const table = authSchema.session;
  const database = db();
  const sessions = database
    .select()
    .from(table)
    .where(and(eq(table.userId, admin.userId), gt(table.expiresAt, new Date())))
    .orderBy(desc(table.lastSeen), desc(table.createdAt))
    .all();
  const last = database
    .select({ at: table.createdAt })
    .from(table)
    .where(eq(table.userId, admin.userId))
    .orderBy(desc(table.createdAt))
    .get();
  return {
    lastLogin: last?.at.getTime() ?? null,
    sessions: sessions
      .map((row) => ({
        current: row.id === admin.sessionId,
        device: deviceLabel(row.userAgent),
        ip: row.ipAddress,
        location: row.clientLocation,
        loginAt: row.createdAt.getTime(),
        lastSeen: (row.lastSeen ?? row.createdAt).getTime(),
        expires: row.expiresAt.getTime(),
      }))
      .sort((a, b) => Number(b.current) - Number(a.current)),
  };
}
