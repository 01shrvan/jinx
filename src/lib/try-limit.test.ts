import assert from "node:assert/strict";
import { test } from "node:test";
import { createTryLimit } from "./try-limit";

test("tries run out and come back with time", () => {
  const canTry = createTryLimit(2, 1_000);
  assert.ok(canTry("asha", 0));
  assert.ok(canTry("asha", 10));
  assert.ok(!canTry("asha", 20));
  assert.ok(canTry("asha", 1_005));
});

test("one person's tries don't use up another's", () => {
  const canTry = createTryLimit(1, 1_000);
  assert.ok(canTry("asha", 0));
  assert.ok(canTry("ravi", 0));
});
