import assert from "node:assert/strict";
import { before, test } from "node:test";
import { seal, unseal } from "./seal";

const KEY = "sk-ant-not-a-real-key-1234";

before(() => {
  process.env.BETTER_AUTH_SECRET ??= "only-for-tests";
});

test("a sealed key opens again for its owner", () => {
  assert.equal(unseal(seal(KEY, "asha"), "asha"), KEY);
});

test("the key can't be seen in what is saved", () => {
  const sealed = seal(KEY, "asha");
  assert.ok(!sealed.includes(KEY));
  assert.notEqual(sealed, seal(KEY, "asha"));
});

test("someone else's key stays shut", () => {
  assert.throws(() => unseal(seal(KEY, "asha"), "ravi"));
});

test("a changed key stays shut", () => {
  const [nonce, tag, body = ""] = seal(KEY, "asha").split(".");
  const flipped = body.startsWith("A")
    ? `B${body.slice(1)}`
    : `A${body.slice(1)}`;
  assert.throws(() => unseal([nonce, tag, flipped].join("."), "asha"));
  assert.throws(() => unseal("nothing", "asha"));
});
