import { test } from "node:test";
import assert from "node:assert/strict";
import { composerKeyAction } from "../src/components/assistant/composer-key";

test("Enter envía una vez; Shift+Enter y la composición pertenecen al editor", () => {
  const enter = {
    key: "Enter",
    shiftKey: false,
    repeat: false,
    isComposing: false,
    keyCode: 13,
  };
  assert.equal(composerKeyAction(enter, "Mi consulta", false), "submit");
  for (const key of [
    { key: "a" },
    { shiftKey: true },
    { isComposing: true },
    { keyCode: 229 },
  ])
    assert.equal(
      composerKeyAction({ ...enter, ...key }, "Mi consulta", false),
      "native",
    );
  assert.equal(
    composerKeyAction({ ...enter, repeat: true }, "Mi consulta", false),
    "ignore",
  );
  assert.equal(composerKeyAction(enter, " \n ", false), "ignore");
  assert.equal(composerKeyAction(enter, "Mi consulta", true), "ignore");
});
