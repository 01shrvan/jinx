import assert from "node:assert/strict";
import { test } from "node:test";
import { isFair, plainVerdict } from "./verdict";

const taken = { same: ["Calendly", "Cal.com"], part: ["Doodle"], opened: 20 };
const partly = { same: [], part: ["Doodle"], opened: 20 };
const empty = { same: [], part: [], opened: 20 };

test("a verdict can't deny rivals that were proven", () => {
  assert.equal(isFair("We didn't find Calendly doing this.", taken), false);
  assert.equal(isFair("Very taken: Calendly already does it.", taken), true);
});

test("a verdict has to name someone from the list", () => {
  assert.equal(isFair("Very taken by the usual names.", taken), false);
  assert.equal(isFair("Partly taken, and crowded.", partly), false);
});

test("a verdict can't claim a full match when there is none", () => {
  assert.equal(isFair("Doodle already does this.", partly), false);
  assert.equal(isFair("Doodle covers part of it.", partly), true);
});

test("a verdict never says nobody has built it", () => {
  assert.equal(isFair("Nobody has built this yet.", empty), false);
  assert.equal(isFair("We didn't find anyone doing this.", empty), true);
});

test("the plain verdict always matches what was found", () => {
  for (const findings of [taken, partly, empty]) {
    assert.equal(isFair(plainVerdict(findings), findings), true);
  }
});
