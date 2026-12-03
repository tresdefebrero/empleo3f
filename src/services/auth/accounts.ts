import { getAuth } from "@/services/auth/config";
import { adminAccess } from "./admin-access";
import { accountSchema } from "@/schemas/auth/account";
import { setRoleSchema } from "@/schemas/auth/role-change";

async function requireManagement(headers: Headers) {
  const access = await adminAccess(headers);
  if (!access.admin) throw new Error("Administrator access is required");
  const auth = getAuth();
  if (!auth) throw new Error("Authentication is unavailable");
  return { auth, admin: access.admin };
}

export async function createAccount(headers: Headers, input: unknown) {
  const { auth } = await requireManagement(headers);
  const { username, ...body } = accountSchema.parse(input);
  return auth.api.createUser({
    headers,
    body: { ...body, data: { username, displayUsername: username } },
  });
}

export async function listAccounts(headers: Headers) {
  const { auth } = await requireManagement(headers);
  return auth.api.listUsers({ headers, query: { limit: 100 } });
}

export async function setAccountRole(headers: Headers, input: unknown) {
  const { auth, admin } = await requireManagement(headers);
  const body = setRoleSchema.parse(input);
  if (body.userId === admin.userId && body.role !== "admin")
    throw new Error("An administrator cannot remove their own role");
  return auth.api.setRole({ headers, body });
}
