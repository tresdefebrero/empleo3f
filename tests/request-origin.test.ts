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
