import assert from "node:assert/strict";
import { test } from "node:test";
import { isNewSince } from "./age";

const savedAt = new Date("2026-12-28");

test("something started after the idea was saved is new", () => {
  assert.equal(isNewSince(new Date("2027-01-10"), savedAt), true);
});

test("a name bought shortly before the idea still counts as new", () => {
  assert.equal(isNewSince(new Date("2026-10-01"), savedAt), true);
});

test("an old company the first search missed is not new", () => {
  assert.equal(isNewSince(new Date("2018-10-04"), savedAt), false);
});

test("no known start date means no alert", () => {
  assert.equal(isNewSince(null, savedAt), false);
});
