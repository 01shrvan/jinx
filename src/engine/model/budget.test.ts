import assert from "node:assert/strict";
import { test } from "node:test";
import { Budget } from "./budget";

test("a budget with room left doesn't wait", () => {
  const budget = new Budget(6_000);
  budget.take(2_000);
  assert.equal(budget.waitFor(3_000), 0);
});

test("an empty budget waits until enough has come back", () => {
  const budget = new Budget(6_000);
  budget.take(6_000);
  const wait = budget.waitFor(3_000);
  assert.ok(wait > 29_000 && wait <= 30_000, String(wait));
});

test("a closed model waits even with room left", () => {
  const budget = new Budget(6_000);
  budget.close(90_000);
  assert.ok(budget.waitFor(10) > 89_000);
  assert.ok(budget.closedFor > 89_000);
});

test("without a limit there is never a wait", () => {
  const budget = new Budget();
  budget.take(1_000_000);
  assert.equal(budget.waitFor(1_000_000), 0);
});
