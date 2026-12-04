import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { desc, eq, sql } from "drizzle-orm";
import { getAuth } from "@/services/auth/config";
import { adminAccess, portalAccess } from "@/services/auth/admin-access";
import { authUsers } from "@/database/schema/auth/user";
import { authVerifications } from "@/database/schema/auth/verification";
import { localMail } from "@/database/schema/mail/local-message";
import { municipalMailbox } from "@/schemas/auth/municipal-mailbox";
import { drainSignInCodes } from "@/services/auth/code-delivery";
import { requestEmailSignIn, signInWithEmailCode } from "@/services/auth/email-otp";
import { configureTestAuth } from "./fixtures/auth";
import { prepareTestDatabase } from "./fixtures/database";

const address = "equipo@tresdefebrero.gob.ar";

test("El acceso municipal requiere el dominio exacto y normaliza la casilla", () => {
  assert.equal(municipalMailbox.parse("  " + address.toUpperCase() + " "), address);
  for (const email of ["externo@example.test", address + ".example.test", "equipo@sub.tresdefebrero.gob.ar"])
    assert.equal(municipalMailbox.safeParse(email).success, false);
});

test("El panel otorga el rol al verificar una casilla nueva y respeta su revocación", async () => {
  const dir = mkdtempSync(join(tmpdir(), "empleo-code-"));
  process.env.EMPLEO_DATA_DIR = dir;
  process.env.MAIL_TRANSPORT = "local";
  configureTestAuth("equipo-qa", "una-clave-de-prueba-larga");
  const database = prepareTestDatabase();
  const headers = new Headers();
  try {
    assert.deepEqual(requestEmailSignIn(address, headers), { email: address });
    assert.equal(database.select().from(authUsers).all().length, 0);
    assert.deepEqual(await drainSignInCodes(database), { sent: 1, failed: 0 });
    const message = database.select().from(localMail).where(eq(localMail.recipient, address)).get();
    const code = message?.body?.match(/\b\d{6}\b/)?.[0];
    assert.ok(code);
    const verification = database.select().from(authVerifications).get();
    assert.ok(verification && !verification.value.startsWith(code + ":"));
    const invalid = code === "000000" ? "999999" : "000000";
    assert.equal(await signInWithEmailCode({ email: address, code: invalid }, headers), false);
    assert.equal(await signInWithEmailCode({ email: address, code }, headers), "admin");
    assert.equal(await signInWithEmailCode({ email: address, code }, headers), false);
    const user = database.select().from(authUsers).where(eq(authUsers.email, address)).get();
    assert.ok(user?.emailVerified);
    assert.equal(user.role, "admin");

    database.update(authUsers).set({ role: "user" }).where(eq(authUsers.id, user.id)).run();
    assert.deepEqual(requestEmailSignIn(address, headers), { email: address });
    assert.deepEqual(await drainSignInCodes(database), { sent: 1, failed: 0 });
    const latestCode = (email: string) => database.select().from(localMail)
      .where(eq(localMail.recipient, email)).orderBy(desc(sql`rowid`)).get()!.body!.match(/\b\d{6}\b/)![0];
    assert.equal(await signInWithEmailCode({ email: address, code: latestCode(address) }, headers), "viewer");
    database.update(authUsers).set({ role: "admin", banned: true }).where(eq(authUsers.id, user.id)).run();
    assert.deepEqual(requestEmailSignIn(address, headers), { email: address });
    assert.deepEqual(await drainSignInCodes(database), { sent: 0, failed: 0 });
    assert.deepEqual(requestEmailSignIn(address, headers), { error: "municipalCodeRequest" });
    const external = "lector@example.test";
    assert.deepEqual(requestEmailSignIn(external, headers), { email: external });
    assert.deepEqual(await drainSignInCodes(database), { sent: 1, failed: 0 });
    assert.equal(await signInWithEmailCode({ email: external, code: latestCode(external) }, headers), "viewer");
    const reader = database.select().from(authUsers).where(eq(authUsers.email, external)).get();
    assert.equal(reader?.role, "user");

    // An external OTP remains read-only even if an administrator grants this identity a role.
    database.update(authUsers).set({ role: "admin" }).where(eq(authUsers.email, external)).run();
    assert.deepEqual(requestEmailSignIn(external, headers), { email: external });
    assert.deepEqual(await drainSignInCodes(database), { sent: 1, failed: 0 });
    const result = await getAuth()!.api.signInEmailOTP({
      body: { email: external, otp: latestCode(external) }, asResponse: true,
    });
    const cookie = result.headers.getSetCookie().map(line => line.split(";")[0]).join("; ");
    assert.ok(cookie);
    const browser = new Headers({ cookie });
    assert.equal((await portalAccess(browser)).mode, "viewer");
    assert.equal((await adminAccess(browser)).status, 403);
    database.update(authUsers).set({ banned: true }).where(eq(authUsers.email, external)).run();
    assert.equal((await portalAccess(browser)).status, 403);
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
