import assert from "node:assert/strict";
import { test } from "node:test";
import { hasEmailInside, isStrongPassword } from "./password";

test("a password needs every rule", () => {
  assert.ok(isStrongPassword("Blue@Chair42"));
  const missingOne = [
    "Blue@Ch42",
    "blue@chair42",
    "BLUE@CHAIR42",
    "Blue@Chairs",
    "BlueChair4242",
  ];
  for (const password of missingOne)
    assert.ok(!isStrongPassword(password), password);
});

test("a space is not a symbol", () => {
  assert.ok(!isStrongPassword("Blue Chair 42"));
});

test("a password can't contain the email name", () => {
  assert.ok(hasEmailInside("Priya.sharma@9", "priya.sharma@example.com"));
  assert.ok(!hasEmailInside("Blue@Chair42", "priya@example.com"));
  assert.ok(!hasEmailInside("Blue@Chair42", "al@example.com"));
});
