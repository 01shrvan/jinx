import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { KeyProblem } from "./key-problem";
import { searchWeb } from "./web-search";

afterEach(() => mock.restoreAll());

test("running out of searches stops the check", async () => {
  mock.method(globalThis, "fetch", async () =>
    Response.json({}, { status: 429, headers: { "retry-after": "600" } }),
  );
  await assert.rejects(searchWeb("bill splitting app"), KeyProblem);
});

test("a short wait is worth waiting for", async () => {
  const answers = [
    Response.json({}, { status: 429, headers: { "retry-after": "0" } }),
    Response.json({
      results: [{ title: "Tabby", url: "https://tabby.example" }],
    }),
  ];
  mock.method(globalThis, "fetch", async () => answers.shift()!);
  const [first] = await searchWeb("bill splitting app");
  assert.equal(first?.title, "Tabby");
});
