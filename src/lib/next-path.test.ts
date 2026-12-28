import assert from "node:assert/strict";
import { test } from "node:test";
import { HOME, safeNextPath } from "./next-path";

test("paths inside the site are kept", () => {
  assert.equal(safeNextPath("/check/4ef49c7b-c3a6"), "/check/4ef49c7b-c3a6");
});

test("anything that leaves the site goes home", () => {
  for (const value of [
    undefined,
    ["/a", "/b"],
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\tevil",
    "javascript:alert(1)",
  ]) {
    assert.equal(safeNextPath(value), HOME);
  }
});

for (const path of [
  "/.//evil.example",
  "/new/../..//evil.example",
  "/new//x",
]) {
  test(`${path} is not followed`, () => {
    assert.equal(safeNextPath(path), HOME);
  });
}
