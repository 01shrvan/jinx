import assert from "node:assert/strict";
import { test } from "node:test";
import { linkToQuote } from "./quote-link";

test("the link jumps to the quoted line", () => {
  assert.equal(
    linkToQuote("https://a.com/features#top", "Split-screen, in one tap"),
    "https://a.com/features#:~:text=Split%2Dscreen%2C%20in%20one%20tap",
  );
});
