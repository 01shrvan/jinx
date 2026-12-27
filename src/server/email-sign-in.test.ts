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

function tokenIn(mail: Mail | undefined): string {
  const link = /https:\S+/.exec(mail?.text ?? "")?.[0];
  return link ? (new URL(link).searchParams.get("token") ?? "") : "";
}

test("a new account starts unconfirmed and gets a link", async () => {
  const { auth, outbox, isConfirmed } = setUp();
  await auth.api.signUpEmail({ body: person });
  assert.equal(outbox[0]?.to, person.email);
  assert.equal(await isConfirmed(), false);
});

test("opening the link confirms the account", async () => {
  const { auth, outbox, isConfirmed } = setUp();
  await auth.api.signUpEmail({ body: person });
  await auth.api.verifyEmail({ query: { token: tokenIn(outbox[0]) } });
  assert.equal(await isConfirmed(), true);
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
