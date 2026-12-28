import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { z } from "zod";
import { OpenModel, readJson, readSettings } from "./open";

type Sent = { model: string; response_format: { type: string } };
type Answer = { status: number; text?: string; wait?: number };

async function askFake(answers: Answer[]) {
  const sent: Sent[] = [];
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const part of request) body += part;
    sent.push(JSON.parse(body));
    const next = answers.shift() ?? { status: 500 };
    const { status, text = "", wait = 0 } = next;
    response.writeHead(status, { "retry-after": String(wait) });
    response.end(JSON.stringify({ choices: [{ message: { content: text } }] }));
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  const settings = readSettings({
    AI_URL: `http://127.0.0.1:${port}/v1/`,
    AI_MODEL: "big",
    AI_FAST_MODEL: "small, spare",
  });
  const model = new OpenModel(settings!);
  const answer = await model
    .ask({ prompt: "Pick one", schema: z.object({ pick: z.number() }) })
    .catch((error: Error) => error);
  server.close();
  server.closeAllConnections();
  return { answer, sent };
}

test("a plain answer is read and the small model is used", async () => {
  const { answer, sent } = await askFake([{ status: 200, text: '{"pick":2}' }]);
  assert.deepEqual(answer, { pick: 2 });
  assert.equal(sent[0]?.model, "small");
});

test("a service without schemas is asked again in a looser way", async () => {
  const { answer, sent } = await askFake([
    { status: 400 },
    { status: 200, text: '```json\n{"pick":3}\n```' },
  ]);
  assert.deepEqual(answer, { pick: 3 });
  assert.equal(sent[1]?.response_format.type, "json_object");
});

test("a busy model is left alone and the next one is asked", async () => {
  const { answer, sent } = await askFake([
    { status: 429, wait: 60 },
    { status: 200, text: '{"pick":4}' },
  ]);
  assert.deepEqual(answer, { pick: 4 });
  assert.deepEqual(
    sent.map(({ model }) => model),
    ["small", "spare"],
  );
});

test("it gives up when every model is out for the day", async () => {
  const out = { status: 429, wait: 3_600 };
  const { answer, sent } = await askFake([out, { ...out }]);
  assert.ok(answer instanceof Error);
  assert.match(answer.message, /no questions left/);
  assert.equal(sent.length, 2);
});

test("an answer in the wrong shape is never used", async () => {
  const wrong = { status: 200, text: '{"pick":"two"}' };
  const { answer } = await askFake([wrong, { ...wrong }]);
  assert.ok(answer instanceof Error);
});

test("thinking out loud is skipped", () => {
  assert.deepEqual(readJson('<think>{maybe}</think>{"a":1}'), { a: 1 });
});

test("without an address nothing is set up", () => {
  assert.equal(readSettings({}), null);
});

test("a model that takes too long hands over to the next one", async () => {
  const asked: string[] = [];
  const server = createServer(async (request, response) => {
    let body = "";
    for await (const part of request) body += part;
    const { model } = JSON.parse(body) as Sent;
    asked.push(model);
    if (model === "slow") return;
    response.end(
      JSON.stringify({ choices: [{ message: { content: '{"pick":3}' } }] }),
    );
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  const { port } = server.address() as AddressInfo;
  const model = new OpenModel({
    address: `http://127.0.0.1:${port}`,
    models: ["slow", "quick"],
    fastModels: ["slow", "quick"],
    patience: 150,
  });
  const question = { prompt: "Pick", schema: z.object({ pick: z.number() }) };
  assert.deepEqual(await model.ask(question), { pick: 3 });
  assert.deepEqual(await model.ask(question), { pick: 3 });
  assert.deepEqual(asked, ["slow", "quick", "quick"]);
  server.closeAllConnections();
  server.close();
});
