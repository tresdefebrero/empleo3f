import type { AdminIdentity } from "@/types/auth/session";
import { touchBrowserSession } from "@/services/auth/sessions";
import { getAuth } from "@/services/auth/config";

export function canUseAdminPanel(user: {
  role?: string | null;
  banned?: boolean | null;
}) {
  return !user.banned && (user.role ?? "").split(",").includes("admin");
}

export async function adminAccess(requestHeaders: Headers) {
  const auth = getAuth();
  if (!auth) return { status: 503 } as const;
  const identity = await auth.api.getSession({ headers: requestHeaders });
  if (!identity) return { status: 401 } as const;
  const { user, session } = identity;
  if (session.impersonatedBy || !canUseAdminPanel(user))
    return { status: 403 } as const;
  const admin: AdminIdentity = {
    username: user.username ?? user.email ?? user.id,
    userId: user.id,
    sessionId: session.id,
  };
  touchBrowserSession(session.id);
  return { admin, status: 200 } as const;
}
