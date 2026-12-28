import assert from "node:assert/strict";
import { test } from "node:test";
import { TooSlow, within } from "./time";

test("work that never ends is given up on", async () => {
  const never = new Promise(() => undefined);
  await assert.rejects(within(20, never), TooSlow);
});

test("quick work comes back as it is", async () => {
  assert.equal(await within(1_000, Promise.resolve("done")), "done");
});
