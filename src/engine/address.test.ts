import assert from "node:assert/strict";
import { test } from "node:test";
import { homepage, parseAddress } from "./address";

function homepageOf(url: string) {
  const address = parseAddress(url);
  return address && homepage(address).url;
}

test("a deep link leads to the homepage", () => {
  assert.equal(
    homepageOf("https://www.granola.ai/pricing"),
    "https://granola.ai/",
  );
});

test("help centres lead to the product", () => {
  assert.equal(homepageOf("https://help.tactiq.io/en/x"), "https://tactiq.io/");
  assert.equal(homepageOf("https://support.grain.com/a"), "https://grain.com/");
});

test("a product called help keeps its own domain", () => {
  assert.equal(homepageOf("https://help.com/a"), "https://help.com/");
});

test("store listings and repos keep their full address", () => {
  const app = "https://apps.apple.com/us/app/x/id123";
  assert.equal(homepageOf(app), app);
  assert.equal(parseAddress(app)?.key, "apps.apple.com/id123");
  assert.equal(
    homepageOf("https://github.com/Owner/Repo/issues/4"),
    "https://github.com/Owner/Repo",
  );
});

test("private, odd and ignored addresses are dropped", () => {
  for (const url of [
    "http://127.0.0.1/",
    "http://printer.local/",
    "https://user:pass@example.com/",
    "https://example.com:8443/",
    "file:///etc/passwd",
    "javascript:alert(1)",
    "https://www.reddit.com/r/x",
    "not a url",
  ]) {
    assert.equal(parseAddress(url), null, url);
  }
});
