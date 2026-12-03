import { createHash, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { hashPassword } from "better-auth/crypto";
import { appMeta } from "@/services/database/schema/metadata";
import { db } from "@/services/database/connection";
import { transaction } from "@/services/database/transaction";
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
  const id = "bootstrap_" + createHash("sha256").update(username).digest("hex");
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
