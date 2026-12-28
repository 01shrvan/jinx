import assert from "node:assert/strict";
import { test } from "node:test";
import { takeGroup } from "./groups";

const size = (text: string) => text.length;

test("a group stops at the most it may hold", () => {
  const items = ["a", "b", "c"];
  assert.deepEqual(takeGroup(items, { most: 2, room: 100, size }), ["a", "b"]);
  assert.deepEqual(items, ["c"]);
});

test("a group stops when the next one doesn't fit", () => {
  const items = ["aaaa", "bbbb", "c"];
  assert.deepEqual(takeGroup(items, { most: 5, room: 6, size }), ["aaaa"]);
});

test("one that is too big still goes alone", () => {
  assert.deepEqual(takeGroup(["aaaaaaaa"], { most: 5, room: 3, size }), [
    "aaaaaaaa",
  ]);
  assert.deepEqual(takeGroup([], { most: 5, room: 3, size }), []);
});
