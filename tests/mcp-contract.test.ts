import test from "node:test";
import pkg from "../package.json";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { authSchema } from "@/services/auth/auth-tables";
import { prepareTestDatabase } from "./fixtures/database";
import { listJobs } from "../src/services/offers/queries";
import { revision } from "@/constants/mcp";
import {
  issueAdminMcpToken,
  issueMcpToken,
  listMcpTokens,
  revokeMcpToken,
} from "../src/services/mcp/credentials";
import { POST } from "../src/app/api/mcp/route";
import { GET as docs } from "../src/app/api/mcp/docs/route";

test("MCP descubre el contrato publicado, exige Bearer y limita las lecturas a las guías y las ofertas públicas", async (t) => {
  const temp = mkdtempSync(join(tmpdir(), "empleo-mcp-"));
  process.env.EMPLEO_DATA_DIR = temp;
  process.env.ADMIN_USERNAME = "equipo-prueba";
  process.env.ADMIN_PASSWORD = "una-clave-sintetica-de-prueba";
  const database = prepareTestDatabase();
  t.after(() => {
    database.$client.close();
    rmSync(temp, { recursive: true, force: true });
  });
  const token = issueMcpToken("equipo-prueba", "cliente de prueba");
  const url = "https://demo.example.test/api/mcp";
  const call = (
    method: string,
    params: Record<string, unknown> = {},
    bearer = token,
    extra: Record<string, string> = {},
    modern = false,
  ) => {
    const headers: Record<string, string> = {
      accept: "application/json, text/event-stream",
      "content-type": "application/json",
      ...(bearer ? { authorization: "Bearer " + bearer } : {}),
      ...extra,
    };
    if (modern) {
      headers["MCP-Protocol-Version"] = revision;
      headers["MCP-Method"] = method;
      if (typeof params.name === "string") headers["MCP-Name"] = params.name;
      params = {
        ...params,
        _meta: {
          "io.modelcontextprotocol/protocolVersion": revision,
          "io.modelcontextprotocol/clientCapabilities": {},
          "io.modelcontextprotocol/clientInfo": {
            name: "prueba",
            version: "1",
          },
        },
      };
    }
    return POST(
      new Request(url, {
        method: "POST",
        headers,
        body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
      }),
    );
  };
  const rpc = async (
    method: string,
    params: Record<string, unknown> = {},
    modern = false,
    bearer = token,
  ) => {
    const response = await call(method, params, bearer, {}, modern);
    const body = await response.text();
    assert.equal(response.status, 200, body);
    const event = response.headers
      .get("content-type")
      ?.startsWith("text/event-stream")
      ? body
          .split("\n")
          .find((line) => line.startsWith("data: {"))
          ?.slice(6)
      : body;
    assert.ok(event, body);
    const parsed = JSON.parse(event);
    assert.ok(!parsed.error, JSON.stringify(parsed.error));
    return parsed.result;
  };
  const discovery = docs(new Request(url + "/docs"));
  assert.equal(discovery.status, 200);
  const metadata = await discovery.json();
  assert.equal(metadata.protocolVersion, revision);
  assert.equal(metadata.version, pkg.version);
  assert.ok(
    metadata.resources.some(
      (r: { uri: string }) => r.uri === "empleo3f://portal/mcp/guia",
    ),
  );
  assert.equal(
    docs(
      new Request(url + "/docs", {
        headers: { "If-None-Match": discovery.headers.get("etag")! },
      }),
    ).status,
    304,
  );
  assert.equal((await call("tools/list", {}, "")).status, 401);
  assert.equal((await call("tools/list", {}, "invalido")).status, 401);
  assert.equal(
    (
      await call("tools/list", {}, token, {
        origin: "https://externo.example.test",
      })
    ).status,
    403,
  );
  const descriptor = await rpc("server/discover", {}, true);
  assert.match(JSON.stringify(descriptor), /2026-07-28/);
  assert.ok(JSON.stringify(descriptor).includes(JSON.stringify(pkg.version)));
  const help = await rpc("resources/read", {
    uri: "empleo3f://portal/mcp/guia",
  });
  assert.equal(
    JSON.parse(help.contents[0].text).discover.method,
    "server/discover",
  );
  const init = await rpc("initialize", {
    protocolVersion: "2025-11-25",
    capabilities: {},
    clientInfo: { name: "suite", version: "1" },
  });
  assert.equal(init.protocolVersion, "2025-11-25");
  const listing = await rpc("tools/list", {}, true);
  assert.deepEqual(
    listing.tools.map((tool: { name: string }) => tool.name).sort(),
    metadata.tools
      .filter(
        (tool: { requiredScope: string }) => tool.requiredScope === "read",
      )
      .map((tool: { name: string }) => tool.name)
      .sort(),
  );
  assert.ok(
    listing.tools.every(
      (tool: { annotations: { readOnlyHint: boolean } }) =>
        tool.annotations.readOnlyHint,
    ),
  );
  const read = async (name: string, args = {}) =>
    await rpc("tools/call", { name, arguments: args }, true);
  const jobs = JSON.parse(
    (await read("list_offers", { limit: 1 })).content[0].text,
  );
  assert.equal(jobs.offers.length, 1);
  const id = listJobs()[0].id;
  assert.equal(
    JSON.parse((await read("get_offer", { id })).content[0].text).id,
    id,
  );
  const resourceUri = "empleo3f://portal/ofertas/" + encodeURIComponent(id);
  assert.equal(
    JSON.parse(
      (await rpc("resources/read", { uri: resourceUri })).contents[0].text,
    ).id,
    id,
  );
  database.$client
    .prepare("UPDATE jobs SET publication='draft' WHERE id=?")
    .run(id);
  assert.equal((await read("get_offer", { id })).isError, true);
  const resources = await rpc("resources/list");
  assert.ok(
    resources.resources.every((r: { uri: string }) => r.uri !== resourceUri),
  );
  const guides = JSON.parse((await read("list_admin_guides")).content[0].text);
  assert.ok(
    JSON.parse(
      (await read("get_admin_guide", { id: guides[0].id })).content[0].text,
    ).steps.length,
  );
  const userId = randomUUID();
  const sessionId = randomUUID();
  const username = "gestion-prueba";
  const now = new Date();
  database
    .insert(authSchema.user)
    .values({
      id: userId,
      username,
      email: "gestion@example.test",
      name: "Cuenta de prueba",
      role: "admin",
      createdAt: now,
      updatedAt: now,
    })
    .run();
  database
    .insert(authSchema.session)
    .values({
      id: sessionId,
      userId,
      token: randomUUID(),
      createdAt: now,
      updatedAt: now,
      expiresAt: new Date(now.getTime() + 3600000),
    })
    .run();
  const adminToken = issueAdminMcpToken(
    { userId, sessionId, username },
    "Prueba administrativa",
  );
  assert.equal(listMcpTokens(username)[0].scope, "admin");
  const adminListing = await rpc("tools/list", {}, true, adminToken);
  assert.deepEqual(
    adminListing.tools.map((tool: { name: string }) => tool.name).sort(),
    metadata.tools.map((tool: { name: string }) => tool.name).sort(),
  );
  const offers = await rpc(
    "tools/call",
    { name: "admin_list_offers", arguments: { publication: "draft" } },
    true,
    adminToken,
  );
  assert.ok(
    JSON.parse(offers.content[0].text).offers.some(
      (offer: { id: string }) => offer.id === id,
    ),
  );
  database
    .update(authSchema.user)
    .set({ role: "user" })
    .where(eq(authSchema.user.id, userId))
    .run();
  assert.equal(
    (await call("tools/list", {}, adminToken, {}, true)).status,
    401,
  );
  const record = listMcpTokens("equipo-prueba")[0];
  revokeMcpToken("equipo-prueba", record.id);
  assert.equal((await call("tools/list")).status, 401);
});
