import assert from "node:assert/strict";
import { test } from "node:test";
import { workOutAllowance } from "./allowance";

const now = new Date("2026-12-28T12:00:00Z");
const hoursAgo = (hours: number) =>
  new Date(now.getTime() - hours * 60 * 60_000);

test("unused checks are counted", () => {
  assert.deepEqual(workOutAllowance([hoursAgo(2)], 3, now), {
    left: 2,
    perDay: 3,
    nextBack: "in about 22 hours",
    note: "2 of 3 free checks left",
  });
});

test("with nothing used there is nothing to wait for", () => {
  assert.equal(workOutAllowance([], 3, now).nextBack, null);
});

test("at the limit it says when the oldest check comes back", () => {
  const { left, note } = workOutAllowance(
    [hoursAgo(1), hoursAgo(20), hoursAgo(5)],
    3,
    now,
  );
  assert.equal(left, 0);
  assert.match(note, /ready in about 4 hours/);
});

test("over the limit it waits until there is room again", () => {
  const used = [hoursAgo(23.5), hoursAgo(20), hoursAgo(5), hoursAgo(1)];
  assert.match(workOutAllowance(used, 3, now).note, /in about 4 hours/);
});

test("a short wait is given in minutes", () => {
  const used = [hoursAgo(23.5), hoursAgo(3), hoursAgo(1)];
  assert.match(workOutAllowance(used, 3, now).note, /in 30 minutes/);
});
