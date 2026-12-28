import assert from "node:assert/strict";
import { test } from "node:test";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import type { Mail } from "@/lib/mail";
import { emailSignIn } from "./email-sign-in";

const person = {
  name: "asha",
  email: "asha@example.com",
  password: "Blue@Chair42",
};

function setUp() {
  const outbox: Mail[] = [];
  const auth = betterAuth({
    baseURL: "https://jinx.test",
    secret: "only-used-in-this-test-0123456789abcdef",
    database: memoryAdapter({
      user: [],
      session: [],
      account: [],
      verification: [],
    }),
    ...emailSignIn(async (mail) => void outbox.push(mail)),
  });
  const isConfirmed = async () => {
    const { user } = await auth.api.signInEmail({
      body: { email: person.email, password: person.password },
    });
    return user.emailVerified;
  };
  return { auth, outbox, isConfirmed };
}

test("a new account starts unconfirmed and gets a link", async () => {
  const { auth, outbox, isConfirmed } = setUp();
  await auth.api.signUpEmail({ body: person });
  assert.equal(outbox[0]?.to, person.email);
  assert.equal(await isConfirmed(), false);
});

async function openLink(
  auth: ReturnType<typeof setUp>["auth"],
  mail: Mail | undefined,
  cookie = "",
) {
  const link = mail?.letter.button.url ?? "";
  return auth.handler(new Request(link, { headers: { cookie } }));
}

async function signUp(auth: ReturnType<typeof setUp>["auth"]) {
  const { headers } = await auth.api.signUpEmail({
    body: person,
    returnHeaders: true,
  });
  return headers.get("set-cookie")?.split(";")[0] ?? "";
}

test("opening the link where you signed up confirms the account", async () => {
  const { auth, outbox, isConfirmed } = setUp();
  const cookie = await signUp(auth);
  await openLink(auth, outbox[0], cookie);
  assert.equal(await isConfirmed(), true);
});

test("the link alone lets nobody in", async () => {
  const { auth, outbox, isConfirmed } = setUp();
  await signUp(auth);
  const answer = await openLink(auth, outbox[0]);
  assert.equal(answer.status, 302);
  assert.match(answer.headers.get("location") ?? "", /^\/sign-in\?next=/);
  assert.equal(await isConfirmed(), false);
});

test("the link doesn't work from another account", async () => {
  const { auth, outbox, isConfirmed } = setUp();
  await signUp(auth);
  const { headers } = await auth.api.signUpEmail({
    body: { ...person, email: "ravi@example.com" },
    returnHeaders: true,
  });
  const cookie = headers.get("set-cookie")?.split(";")[0];
  await openLink(auth, outbox[0], cookie);
  assert.equal(await isConfirmed(), false);
});

test("a made up link confirms nothing", async () => {
  const { auth, isConfirmed } = setUp();
  await auth.api.signUpEmail({ body: person });
  await assert.rejects(auth.api.verifyEmail({ query: { token: "made-up" } }));
  assert.equal(await isConfirmed(), false);
});

test("the server refuses a weak password", async () => {
  const { auth, outbox } = setUp();
  for (const password of ["alllowercase", "Asha@Asha123"])
    await assert.rejects(
      auth.api.signUpEmail({ body: { ...person, password } }),
      /password/i,
    );
  assert.equal(outbox.length, 0);
});
