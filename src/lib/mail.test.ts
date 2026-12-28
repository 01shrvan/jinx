import assert from "node:assert/strict";
import { afterEach, beforeEach, mock, test } from "node:test";
import { sendMail } from "./mail";

const mail = {
  to: "asha@example.com",
  subject: "Hello",
  letter: {
    title: "Hello",
    intro: "An idea",
    items: [
      {
        name: "<b>Rival</b>",
        url: "https://rival.example/?a=1&b=2",
        quote: '<img src="x">',
      },
    ],
    button: { label: "Open it", url: "https://jinx.example/go?a=1&b=2" },
    note: "Bye",
  },
};

function answerWith(status: number, body: object) {
  return mock.method(globalThis, "fetch", async () =>
    Response.json(body, { status }),
  );
}

beforeEach(() => {
  process.env.BREVO_API_KEY = "test-key";
  process.env.MAIL_FROM = "hello@example.com";
});

afterEach(() => {
  mock.restoreAll();
  delete process.env.BREVO_API_KEY;
  delete process.env.MAIL_FROM;
});

test("a mail goes to one person with a button and a plain copy", async () => {
  const send = answerWith(201, { messageId: "1" });
  await sendMail(mail);
  const [url, options] = send.mock.calls[0]!.arguments;
  const body = JSON.parse(String(options?.body));
  assert.equal(url, "https://api.brevo.com/v3/smtp/email");
  assert.equal(new Headers(options?.headers).get("api-key"), "test-key");
  assert.equal(body.sender.email, "hello@example.com");
  assert.deepEqual(body.to, [{ email: "asha@example.com" }]);
  assert.match(body.textContent, /https:\/\/jinx\.example\/go\?a=1&b=2/);
  assert.match(
    body.htmlContent,
    /href="https:\/\/jinx\.example\/go\?a=1&amp;b=2"/,
  );
  assert.doesNotMatch(body.htmlContent, /undefined/);
  assert.equal(body.headers, undefined);
});

test("words from other sites never become markup", async () => {
  const send = answerWith(201, {});
  await sendMail(mail);
  const [, options] = send.mock.calls[0]!.arguments;
  const { htmlContent } = JSON.parse(String(options?.body));
  assert.doesNotMatch(htmlContent, /<b>Rival|<img src="x"/);
  assert.match(htmlContent, /&lt;b&gt;Rival/);
});

test("the same alert always carries the same id", async () => {
  const send = answerWith(201, {});
  await sendMail({ ...mail, key: "one-two" });
  await sendMail({ ...mail, key: "one-two" });
  const ids = send.mock.calls.map(
    ({ arguments: [, options] }) =>
      JSON.parse(String(options?.body)).headers.idempotencyKey,
  );
  assert.match(
    ids[0],
    /^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-8[\da-f]{3}-[\da-f]{12}$/,
  );
  assert.equal(ids[0], ids[1]);
});

test("an alert that already went out is not an error", async () => {
  answerWith(400, { code: "duplicate_parameter" });
  await sendMail({ ...mail, key: "one" });
});

test("a refused mail says why", async () => {
  answerWith(401, { code: "unauthorized", message: "Key not found" });
  await assert.rejects(sendMail(mail), /401: Key not found/);
});
