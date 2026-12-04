import assert from "node:assert/strict";
import test from "node:test";
import { isSameOriginRequest } from "../src/lib/api/request-origin";

test("development accepts loopback aliases only at the same scheme and port", (t) => {
  const previous = process.env.NODE_ENV;
  t.after(() => {
    if (previous === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Object.assign(process.env, { NODE_ENV: previous });
  });
  const matches = (origin: string) =>
    isSameOriginRequest(
      new Request("http://localhost:3517/api", { headers: { origin } }),
    );
  Object.assign(process.env, { NODE_ENV: "development" });
  assert(matches("http://127.0.0.1:3517"));
  assert(!matches("http://127.0.0.1:3518"));
  assert(!matches("https://127.0.0.1:3517"));
  assert(!matches("http://other.example:3517"));
  assert(!matches("null"));
  Object.assign(process.env, { NODE_ENV: "production" });
  assert(!matches("http://127.0.0.1:3517"));
});

test("admin writes in production require the configured canonical origin", (t) => {
  const nodeEnv = process.env.NODE_ENV;
  const appBaseUrl = process.env.APP_BASE_URL;
  t.after(() => {
    if (nodeEnv === undefined) Reflect.deleteProperty(process.env, "NODE_ENV");
    else Object.assign(process.env, { NODE_ENV: nodeEnv });
    if (appBaseUrl === undefined) delete process.env.APP_BASE_URL;
    else process.env.APP_BASE_URL = appBaseUrl;
  });
  Object.assign(process.env, { NODE_ENV: "production" });
  process.env.APP_BASE_URL = "https://empleo.example.test";
  const matches = (origin: string) =>
    isSameOriginRequest(
      new Request("http://localhost:3517/api", { headers: { origin } }),
      { canonicalInProduction: true },
    );

  assert(matches("https://empleo.example.test"));
  assert(!matches("http://localhost:3517"));
  assert(!matches("https://empleo.example.test/"));
});
