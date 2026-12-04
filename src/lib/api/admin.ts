import { apiTranslator } from "@/i18n/messages";
import { adminAccess } from "@/services/auth/admin-access";
import { isSameOriginRequest } from "@/lib/api/request-origin";
import { apiError } from "./response";

const t = apiTranslator("api");
export async function authorizeAdmin(request: Request, { write = false } = {}) {
  if (write && !isSameOriginRequest(request, { canonicalInProduction: true }))
    return {
      response: apiError(t("invalidOrigin"), 403),
      admin: null,
    } as const;
  const access = await adminAccess(request.headers);
  if (access.admin) return { admin: access.admin, response: null } as const;
  const { status } = access;
  return {
    admin: null,
    response: apiError(
      t(
        status === 503
          ? "authUnavailable"
          : status === 403
            ? "forbidden"
            : "signIn",
      ),
      status,
    ),
  } as const;
}
