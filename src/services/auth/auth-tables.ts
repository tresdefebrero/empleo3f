import { authUsers } from "./schema/user";
import { authSessions } from "./schema/session";
import { authAccounts } from "./schema/account";
import { authVerifications } from "./schema/verification";

export const authSchema = {
  user: authUsers,
  session: authSessions,
  account: authAccounts,
  verification: authVerifications,
};
