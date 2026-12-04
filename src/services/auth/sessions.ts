import type { AdminIdentity } from "@/types/auth/session";
import { and, desc, eq, gt, isNull, lt, or } from "drizzle-orm";
import { authSchema } from "@/services/auth/auth-tables";
import { deviceLabel } from "@/lib/auth/device-label";
import { sessionContext } from "@/services/auth/proxy-context";
import { db } from "@/database/connection";

export function touchBrowserSession(sessionId: string, now = new Date()) {
  const table = authSchema.session;
  db()
    .update(table)
    .set({ lastSeen: now })
    .where(
      and(
        eq(table.id, sessionId),
        or(
          isNull(table.lastSeen),
          lt(table.lastSeen, new Date(now.getTime() - 60_000)),
        ),
      ),
    )
    .run();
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
