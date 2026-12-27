import assert from "node:assert/strict";
import { test } from "node:test";
import { NextRequest } from "next/server";
import { config, proxy } from "./proxy";

function visit(path: string, init: { method?: string; from?: string } = {}) {
  return proxy(
    new NextRequest(`https://jinx.test${path}`, {
      method: init.method,
      headers: init.from ? { "sec-fetch-site": init.from } : {},
    }),
  );
}

test("every page and api path goes through the proxy", () => {
  const matcher = new RegExp(`^${config.matcher[0]}$`);
  for (const path of ["/", "/new", "/ideas", "/check/1", "/s/abc", "/sign-in"])
    assert.ok(matcher.test(path), path);
  assert.ok(matcher.test("/api/screenshots/1"));
  assert.ok(!matcher.test("/_next/static/chunk.js"));
});

test("each visit gets its own nonce", () => {
  const read = () => {
    const policy = visit("/").headers.get("content-security-policy") ?? "";
    return /'nonce-([^']+)'/.exec(policy)?.[1];
  };
  const first = read();
  assert.ok(first);
  assert.notEqual(first, read());
});

test("scripts can't run inline and nobody can frame the site", () => {
  const policy = visit("/").headers.get("content-security-policy") ?? "";
  const scripts = policy.split("; ").find((rule) => rule.startsWith("script"));
  assert.ok(!scripts?.includes("unsafe-inline"));
  assert.ok(!scripts?.includes("unsafe-eval"));
  assert.match(policy, /frame-ancestors 'none'/);
});

test("a form on another site can't post here", () => {
  for (const from of ["cross-site", "same-site"])
    assert.equal(visit("/new", { method: "POST", from }).status, 403);
  assert.equal(
    visit("/new", { method: "POST", from: "same-origin" }).status,
    200,
  );
});

test("a link from another site still opens", () => {
  assert.equal(visit("/", { from: "cross-site" }).status, 200);
});

test("private pages stay out of search engines", () => {
  for (const path of ["/check/1", "/s/abc", "/ideas", "/api/checks/1/events"])
    assert.match(visit(path).headers.get("x-robots-tag") ?? "", /noindex/);
  for (const path of ["/", "/how-it-works", "/sign-in", "/privacy"])
    assert.equal(visit(path).headers.get("x-robots-tag"), null);
});
