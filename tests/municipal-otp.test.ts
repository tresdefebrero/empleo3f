import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { eq } from "drizzle-orm";
import { authUsers } from "@/database/schema/auth/user";
import { authVerifications } from "@/database/schema/auth/verification";
import { localMail } from "@/database/schema/mail/local-message";
import { municipalMailbox } from "@/schemas/auth/municipal-mailbox";
import { drainMunicipalCodes } from "@/services/auth/code-delivery";
import { requestMunicipalSignIn, signInWithMunicipalCode } from "@/services/auth/municipal-otp";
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
    assert.deepEqual(requestMunicipalSignIn(address, headers), { email: address });
    assert.equal(database.select().from(authUsers).all().length, 0);
    assert.deepEqual(await drainMunicipalCodes(database), { sent: 1, failed: 0 });
    const message = database.select().from(localMail).where(eq(localMail.recipient, address)).get();
    const code = message?.body?.match(/\b\d{6}\b/)?.[0];
    assert.ok(code);
    const verification = database.select().from(authVerifications).get();
    assert.ok(verification && !verification.value.startsWith(code + ":"));
    const invalid = code === "000000" ? "999999" : "000000";
    assert.equal(await signInWithMunicipalCode({ email: address, code: invalid }, headers), false);
    assert.equal(await signInWithMunicipalCode({ email: address, code }, headers), true);
    assert.equal(await signInWithMunicipalCode({ email: address, code }, headers), false);
    const user = database.select().from(authUsers).where(eq(authUsers.email, address)).get();
    assert.ok(user?.emailVerified);
    assert.equal(user.role, "admin");

    database.update(authUsers).set({ role: "user" }).where(eq(authUsers.id, user.id)).run();
    assert.deepEqual(requestMunicipalSignIn(address, headers), { email: address });
    assert.deepEqual(await drainMunicipalCodes(database), { sent: 0, failed: 0 });
    database.update(authUsers).set({ role: "admin", banned: true }).where(eq(authUsers.id, user.id)).run();
    assert.deepEqual(requestMunicipalSignIn(address, headers), { email: address });
    assert.deepEqual(await drainMunicipalCodes(database), { sent: 0, failed: 0 });
    assert.deepEqual(requestMunicipalSignIn(address, headers), { error: "municipalCodeRequest" });
  } finally {
    database.$client.close();
    rmSync(dir, { recursive: true, force: true });
  }
});
