import assert from "node:assert/strict";
import { test } from "node:test";
import { findSecureAddress } from "./secure-address";

const SITE = "https://jinx.example";

test("a plain http visit moves to https and keeps the page", () => {
  const visit = { path: "/s/abc?from=mail", scheme: "http" };
  assert.equal(
    findSecureAddress(visit, SITE),
    "https://jinx.example/s/abc?from=mail",
  );
});

test("an https visit stays where it is", () => {
  assert.equal(findSecureAddress({ path: "/", scheme: "https" }, SITE), null);
});

test("nothing moves while the site itself runs on http", () => {
  const visit = { path: "/", scheme: "http" };
  assert.equal(findSecureAddress(visit, "http://localhost:3400"), null);
  assert.equal(findSecureAddress(visit, undefined), null);
});

test("a tricky path can't lead to another site", () => {
  const visit = { path: "//evil.example", scheme: "http" };
  const target = findSecureAddress(visit, SITE);
  assert.equal(new URL(target!).origin, SITE);
});
