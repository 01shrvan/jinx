import assert from "node:assert/strict";
import { test } from "node:test";
import { describeClosed, isOpenTo } from "./open-to";

test("nobody can start a check when the list is empty", () => {
  assert.ok(!isOpenTo(undefined, "asha@example.com"));
  assert.ok(!isOpenTo("", "asha@example.com"));
  assert.ok(!isOpenTo("asha@example.com", undefined));
});

test("listed people can start a check", () => {
  const list = "asha@example.com, Ravi@example.com";
  assert.ok(isOpenTo(list, "asha@example.com"));
  assert.ok(isOpenTo(list, "ravi@example.com"));
  assert.ok(!isOpenTo(list, "sha@example.com"));
});

test("everyone opens it to visitors too", () => {
  assert.ok(isOpenTo("everyone", undefined));
});

test("someone signed out is told to sign in", () => {
  assert.match(describeClosed(undefined), /sign in/);
  assert.doesNotMatch(describeClosed("asha@example.com"), /sign in/);
});
