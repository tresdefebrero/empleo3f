import { authUsers } from "@/database/schema/auth/user";
import { authSessions } from "@/database/schema/auth/session";
import { authAccounts } from "@/database/schema/auth/account";
import { authVerifications } from "@/database/schema/auth/verification";

export const authSchema = {
  user: authUsers,
  session: authSessions,
  account: authAccounts,
  verification: authVerifications,
};
