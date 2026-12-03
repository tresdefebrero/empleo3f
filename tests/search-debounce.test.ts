import assert from "node:assert/strict";
import test from "node:test";
import { createSearchDebounce } from "../src/lib/search/search-debounce";

test("groups keystrokes and cancels stale callbacks on clear, manual submission and unmount", (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const values: string[] = [];
  const search = createSearchDebounce((value) => values.push(value));
  search.schedule("m");
  t.mock.timers.tick(220);
  search.schedule("me");
  t.mock.timers.tick(299);
  assert.deepEqual(values, []);
  t.mock.timers.tick(1);
  assert.deepEqual(values, ["me"]);
  search.schedule("metal");
  search.schedule("");
  assert.deepEqual(values, ["me", ""]);
  search.schedule("cas");
  search.flush("caseros");
  search.schedule("fuera");
  search.cancel();
  t.mock.timers.tick(500);
  assert.deepEqual(values, ["me", "", "caseros"]);
});
