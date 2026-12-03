import { touchBrowserSession } from "@/services/auth/sessions";
import { getAuth } from "@/services/auth/config";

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
  touchBrowserSession(session.id);
  return { admin, status: 200 } as const;
}
