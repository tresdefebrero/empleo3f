import { randomUUID } from "node:crypto";
import { sha256Hex } from "@/utils/crypto/sha256";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { appMeta } from "@/database/schema/metadata/metadata";
import { db } from "@/database/connection";
import { transaction } from "@/database/transaction";
import { passwordSchema } from "@/schemas/auth/password";
import { usernameSchema } from "@/schemas/auth/username";
import { authSchema } from "./auth-tables";

const marker = "better_auth_bootstrap";

export async function bootstrapAdmin(username: string) {
  if (
    username !== process.env.ADMIN_USERNAME ||
    !usernameSchema.safeParse(username).success
  )
    return;
  const password = passwordSchema.safeParse(process.env.ADMIN_PASSWORD);
  if (!password.success) return;
  const database = db();
  const { user, account } = authSchema;
  const id = "bootstrap_" + sha256Hex(username);
  if (database.select().from(appMeta).where(eq(appMeta.key, marker)).get())
    return;

  const hash = await hashPassword(password.data);
  const now = new Date();
  transaction(database, () => {
    if (database.select().from(appMeta).where(eq(appMeta.key, marker)).get())
      return;
    const inserted = database
      .insert(user)
      .values({
        id,
        username,
        displayUsername: username,
        name: username,
        role: "admin",
        email: id + "@empleo3f.invalid",
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing()
      .run();
    if (!inserted.changes) return;
    database
      .insert(account)
      .values({
        id: randomUUID(),
        accountId: id,
        providerId: "credential",
        userId: id,
        password: hash,
        createdAt: now,
        updatedAt: now,
      })
      .run();
    database.insert(appMeta).values({ key: marker, value: id }).run();
  });
}
