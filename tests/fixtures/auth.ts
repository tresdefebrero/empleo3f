import assert from "node:assert/strict";
import { bootstrapAdmin } from "../../src/lib/auth/bootstrap";
import { getAuth } from "../../src/lib/auth/config";

export function configureTestAuth(username: string, password: string) {
  process.env.ADMIN_USERNAME = username;
  process.env.ADMIN_PASSWORD = password;
  process.env.BETTER_AUTH_SECRET = "empleo3f-isolated-test-auth-secret";
  const origin = (process.env.APP_BASE_URL = "https://empleo.example.test");

  return {
    origin,
    async signIn() {
      await bootstrapAdmin(username);
      const response = await getAuth()!.api.signInUsername({
        body: { username, password },
        asResponse: true,
      });
      assert.equal(response.status, 200);
      const cookie = response.headers.getSetCookie().map((line) => line.split(";")[0]).join("; ");
      assert.ok(cookie);
      return cookie;
    },
    async signOut(cookie: string) {
      await getAuth()!.api.signOut({ headers: new Headers({ cookie, origin }) });
    },
  };
}
