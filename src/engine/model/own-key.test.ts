import assert from "node:assert/strict";
import { afterEach, mock, test } from "node:test";
import { z } from "zod";
import { KeyProblem, reportProblems } from "./key-problem";
import { createKeyModel, testKey } from "./own-key";
import { CAREFUL_MODEL } from "./types";

const schema = z.object({ pick: z.number() });
const question = { prompt: "Pick one", schema };

function answerWith(status: number, body: object) {
  return mock.method(globalThis, "fetch", async () =>
    Response.json(body, { status }),
  );
}

afterEach(() => mock.restoreAll());

test("a Gemini key goes to Gemini and nowhere else", async () => {
  const send = answerWith(200, {
    choices: [{ message: { content: '{"pick":2}' } }],
  });
  const answer = await createKeyModel("gemini", "my-key").ask(question);
  assert.deepEqual(answer, { pick: 2 });
  const [url, options] = send.mock.calls[0]!.arguments;
  assert.equal(new URL(String(url)).host, "generativelanguage.googleapis.com");
  assert.equal(
    new Headers(options?.headers).get("authorization"),
    "Bearer my-key",
  );
});

test("a Claude key goes to Claude with the answer's shape", async () => {
  const send = answerWith(200, {
    id: "msg_1",
    type: "message",
    role: "assistant",
    model: "claude-haiku-5-5",
    content: [{ type: "text", text: '{"pick":3}' }],
    stop_reason: "end_turn",
    usage: { input_tokens: 1, output_tokens: 1 },
  });
  const answer = await createKeyModel("claude", "my-key").ask(question);
  assert.deepEqual(answer, { pick: 3 });
  const [url, options] = send.mock.calls[0]!.arguments;
  assert.equal(new URL(String(url)).host, "api.anthropic.com");
  assert.equal(
    new Headers(options?.headers).get("authorization"),
    "Bearer my-key",
  );
  assert.equal(
    JSON.parse(String(options?.body)).output_config.format.type,
    "json_schema",
  );
});

test("a picked Claude model does the careful work only", async () => {
  const asked: string[] = [];
  mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    asked.push(JSON.parse(String(init.body)).model);
    return Response.json(
      { error: { type: "x", message: "x" } },
      { status: 400 },
    );
  });
  const model = createKeyModel("claude", "my-key", "claude-opus-5-6");
  await model.ask({ ...question, model: CAREFUL_MODEL }).catch(() => null);
  await model.ask(question).catch(() => null);
  assert.deepEqual(
    [...new Set(asked)],
    ["claude-opus-5-6", "claude-haiku-5-5"],
  );
});

test("a paid service never moves to a dearer model", async () => {
  const asked: string[] = [];
  mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    asked.push(JSON.parse(String(init.body)).model);
    return Response.json({}, { status: 429, headers: { "retry-after": "0" } });
  });
  const model = createKeyModel("openai", "my-key", "gpt-6-luna");
  await model.ask({ ...question, model: CAREFUL_MODEL }).catch(() => null);
  assert.deepEqual([...new Set(asked)], ["gpt-6-luna"]);
});

test("a refused key is told apart from a broken check", async () => {
  answerWith(401, { error: { message: "Incorrect key provided: my-key" } });
  const found: string[] = [];
  const model = reportProblems(createKeyModel("openai", "my-key"), (problem) =>
    found.push(problem.message),
  );
  await assert.rejects(model.ask(question), KeyProblem);
  assert.equal(found.length, 1);
  assert.match(found[0] ?? "", /OpenAI didn't accept/);
  assert.doesNotMatch(found[0] ?? "", /my-key/);
});

test("an empty account says so", async () => {
  answerWith(429, { error: { code: "insufficient_quota" } });
  await assert.rejects(
    createKeyModel("openai", "my-key").ask(question),
    /out of credit/,
  );
});

test("a key is only saved when its owner accepts it", async () => {
  answerWith(400, { error: { message: "Please pass a valid API key" } });
  assert.equal(await testKey("gemini", "my-key"), "refused");
  mock.restoreAll();
  answerWith(200, { data: [] });
  assert.equal(await testKey("gemini", "my-key"), "works");
  mock.restoreAll();
  answerWith(200, { data: [{ id: "models/gemini-3.8-flash" }] });
  assert.equal(await testKey("gemini", "my-key", "gemini-3.8-flash"), "works");
  assert.equal(await testKey("gemini", "my-key", "gemini-4-neon"), "no model");
  mock.restoreAll();
  answerWith(503, {});
  assert.equal(await testKey("gemini", "my-key"), "unreachable");
});

test("a crowded Gemini model hands over to the next one at once", async () => {
  const asked: string[] = [];
  mock.method(globalThis, "fetch", async (_url: string, init: RequestInit) => {
    const { model } = JSON.parse(String(init.body));
    asked.push(model);
    return model === "gemini-3.5-flash-lite"
      ? Response.json({ choices: [{ message: { content: '{"pick":4}' } }] })
      : Response.json({ error: { code: 503 } }, { status: 503 });
  });
  const start = Date.now();
  const model = createKeyModel("gemini", "my-key");
  const careful = { ...question, model: CAREFUL_MODEL };
  assert.deepEqual(await model.ask(careful), { pick: 4 });
  assert.deepEqual(await model.ask(careful), { pick: 4 });
  assert.deepEqual(asked, [
    "gemini-helium",
    "gemini-3.8-flash",
    "gemini-3.5-flash-lite",
    "gemini-3.5-flash-lite",
  ]);
  assert.ok(Date.now() - start < 2_000);
});
