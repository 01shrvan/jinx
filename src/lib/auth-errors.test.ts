import assert from "node:assert/strict";
import { test } from "node:test";
import { describeAuthError } from "./auth-errors";

test("a server that is down gets its own message", () => {
  assert.match(describeAuthError(undefined, 502), /isn't answering/);
  assert.match(describeAuthError(undefined, 503), /isn't answering/);
});

test("a known problem keeps its own message", () => {
  assert.match(describeAuthError("INVALID_TOKEN", 400), /run out/);
  assert.match(describeAuthError(undefined, 429), /Too many tries/);
});
