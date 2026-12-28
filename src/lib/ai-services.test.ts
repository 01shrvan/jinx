import assert from "node:assert/strict";
import { test } from "node:test";
import { findModel, guessService } from "./ai-services";

test("a picked model is used", () => {
  assert.equal(findModel("claude", "claude-opus-5-6").name, "Opus 5.6");
});

test("a model that is gone falls back to the usual one", () => {
  assert.equal(findModel("claude", "claude-gone-1").name, "Sonnet 5.6");
  assert.equal(findModel("gemini", null).name, "Helium");
});

test("a model from another company is never used", () => {
  assert.equal(findModel("openai", "claude-opus-5-6").name, "GPT-6.2 Sol");
});

test("a pasted key says whose it is", () => {
  assert.equal(guessService("gsk_something"), "groq");
  assert.equal(guessService("sk-ant-something"), "claude");
  assert.equal(guessService("tvly-something"), null);
});
