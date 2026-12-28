import assert from "node:assert/strict";
import { test } from "node:test";
import { describeDevice } from "./device";

const CASES = {
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36":
    "Chrome on Windows",
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36 Edg/143.0.0.0":
    "Edge on Windows",
  "Mozilla/5.0 (iPhone; CPU iPhone OS 19_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.2 Mobile/15E148 Safari/604.1":
    "Safari on iPhone",
  "Mozilla/5.0 (Linux; Android 16; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36":
    "Chrome on Android",
  "curl/8.9": "Unknown device",
};

for (const [userAgent, name] of Object.entries(CASES)) {
  test(`${name} is recognised`, () => {
    assert.equal(describeDevice(userAgent), name);
  });
}

test("a missing user agent is fine", () => {
  assert.equal(describeDevice(null), "Unknown device");
});
