import { randomUUID } from "node:crypto";
import { request, type IncomingHttpHeaders } from "node:http";
import { readFile } from "node:fs/promises";
import { eq } from "drizzle-orm";
import { db } from "../src/db";
import { checks, ideas, rateLimit, sites, user } from "../src/db/schema";

const TARGET = new URL(process.env.ATTACK_URL || "http://localhost:3400");
if (!["localhost", "127.0.0.1"].includes(TARGET.hostname)) {
  throw new Error("This only attacks your own computer");
}

type Reply = { status: number; headers: IncomingHttpHeaders; body: string };
type Ask = {
  method?: string;
  headers?: Record<string, string>;
  body?: string;
  cookie?: string;
};

function ask(path: string, options: Ask = {}): Promise<Reply> {
  const { method = "GET", headers = {}, body, cookie } = options;
  return new Promise((resolve, reject) => {
    const sent = request(
      {
        host: TARGET.hostname,
        port: TARGET.port,
        path,
        method,
        timeout: 20_000,
        headers: {
          ...(body && { "content-length": Buffer.byteLength(body) }),
          ...(cookie && { cookie }),
          ...headers,
        },
      },
      (reply) => {
        let text = "";
        reply.setEncoding("utf8");
        reply.on("data", (part) => (text += part));
        reply.on("end", () =>
          resolve({
            status: reply.statusCode ?? 0,
            headers: reply.headers,
            body: text,
          }),
        );
        reply.on("error", reject);
      },
    );
    sent.on("timeout", () => sent.destroy(new Error("No answer")));
    sent.on("error", reject);
    sent.end(body);
  });
}

function send(path: string, data: unknown, extra: Ask = {}) {
  return ask(path, {
    method: "POST",
    body: JSON.stringify(data),
    ...extra,
    headers: {
      "content-type": "application/json",
      origin: TARGET.origin,
      ...extra.headers,
    },
  });
}

const cookieOf = ({ headers }: Reply) =>
  (headers["set-cookie"] ?? []).map((line) => line.split(";")[0]).join("; ");

const results: boolean[] = [];
function report(isSafe: boolean, name: string, detail = "") {
  results.push(isSafe);
  console.log(
    `${isSafe ? "safe  " : "BROKEN"} ${name}${detail && ` (${detail})`}`,
  );
}

const PASSWORD = `Attack-${randomUUID()}`;
const made: string[] = [];

async function signUp(name: string) {
  const email = `${name}-${randomUUID().slice(0, 8)}@example.com`;
  const reply = await send("/api/auth/sign-up/email", {
    email,
    name,
    password: PASSWORD,
  });
  if (reply.status !== 200) throw new Error(`Sign up failed: ${reply.body}`);
  made.push(email);
  return { email, cookie: cookieOf(reply), id: JSON.parse(reply.body).user.id };
}

async function addCheck(userId: string) {
  const [idea] = await db
    .insert(ideas)
    .values({ userId, text: "<img src=x onerror=alert(1)> a private idea" })
    .returning();
  const [check] = await db
    .insert(checks)
    .values({
      ideaId: idea!.id,
      status: "running",
      worker: "attack",
      leaseUntil: new Date(Date.now() + 10 * 60_000),
    })
    .returning();
  const screenshot = randomUUID();
  await db.insert(sites).values({
    checkId: check!.id,
    position: 1,
    key: "example.com",
    host: "example.com",
    url: "https://example.com",
    name: "Example",
    source: "test",
    screenshot,
  });
  return { checkId: check!.id, screenshot };
}

async function tryHeaders() {
  for (const path of ["/", "/new", "/ideas", "/sign-in", "/removal"]) {
    const { headers } = await ask(path);
    const policy = String(headers["content-security-policy"] ?? "");
    const isSafe =
      policy.includes("nonce-") &&
      policy.includes("frame-ancestors 'none'") &&
      headers["x-content-type-options"] === "nosniff" &&
      headers["x-powered-by"] === undefined;
    report(isSafe, `security headers on ${path}`);
  }
}

async function tryHiddenFiles() {
  const paths = [
    "/.env",
    "/.env.local",
    "/.git/config",
    "/.data/outbox",
    "/HANDOFF.md",
    "/..%2f.env.local",
    "/_next/static/..%2f..%2f..%2f.env.local",
    "/api/screenshots/..%2f..%2f.env.local",
    "/@fs/.env.local",
  ];
  const replies = await Promise.all(paths.map((path) => ask(path)));
  replies.forEach(({ status, body }, index) => {
    const isSafe = status >= 300 && !body.includes("BETTER_AUTH_SECRET");
    report(isSafe, `reading ${paths[index]}`, String(status));
  });
}

async function tryRedirects() {
  const places = [
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/.//evil.example",
    "/%09/evil.example",
    "javascript:alert(1)",
    "/new/../..//evil.example",
  ];
  for (const place of places) {
    const { headers } = await ask(
      `/welcome?error=x&next=${encodeURIComponent(place)}`,
    );
    const next = new URL(headers.location ?? "/", TARGET).searchParams.get(
      "next",
    );
    report(!/evil|javascript/.test(next ?? ""), `sent on to ${place}`);
  }
}

async function tryOtherSites() {
  const crossSite = { "sec-fetch-site": "cross-site" };
  const page = await ask("/new", { method: "POST", headers: crossSite });
  report(page.status === 403, "another site posting a form", `${page.status}`);

  const login = await send(
    "/api/auth/sign-out",
    {},
    { headers: { origin: "https://evil.example" }, cookie: "a=b" },
  );
  report(
    login.status === 403,
    "another site using the login",
    `${login.status}`,
  );

  const poisoned = await send(
    "/api/auth/sign-in/email",
    { email: "nobody@example.com", password: PASSWORD },
    { headers: { host: "evil.example", origin: "http://evil.example" } },
  );
  report(
    poisoned.status >= 400,
    "pretending to be another host",
    `${poisoned.status}`,
  );
}

async function tryStrangers(
  victim: { cookie: string },
  attacker: { cookie: string },
  { checkId, screenshot }: { checkId: string; screenshot: string },
) {
  const own = await ask(`/check/${checkId}`, { cookie: victim.cookie });
  report(own.status === 200, "the owner can open their check", `${own.status}`);
  report(!own.body.includes("<img src=x"), "a script hidden in an idea");

  for (const [who, cookie] of [
    ["a guest", ""],
    ["another user", attacker.cookie],
  ] as const) {
    for (const path of [
      `/check/${checkId}`,
      `/api/checks/${checkId}/events`,
      `/api/screenshots/${screenshot}`,
    ]) {
      const { status, body } = await ask(path, { cookie });
      const isSafe = status !== 200 || !body.includes("a private idea");
      report(
        isSafe && status !== 200,
        `${who} opening ${path.split("/")[1]}`,
        `${status}`,
      );
    }
  }
  const { status } = await ask(`/check/${checkId}'%20or%201=1--`);
  report(status === 404, "database code in an address", `${status}`);
}

async function tryProfile(attacker: { cookie: string; id: string }) {
  const sent = await send(
    "/api/auth/update-user",
    { emailVerified: true, id: "someone", image: "https://evil.example/a.png" },
    { cookie: attacker.cookie },
  );
  report(
    sent.status >= 400,
    "changing fields that aren't yours",
    `${sent.status}`,
  );

  const removed = await send(
    "/api/auth/delete-user",
    {},
    { cookie: attacker.cookie },
  );
  report(
    removed.status === 400,
    "deleting an account without a password",
    `${removed.status}`,
  );

  const weak = await send(
    "/api/auth/change-password",
    { currentPassword: PASSWORD, newPassword: "password" },
    { cookie: attacker.cookie },
  );
  report(weak.status === 400, "setting a weak password", `${weak.status}`);
}

async function tryFlood(cookie: string, checkId: string) {
  const open = Array.from({ length: 30 }, () => {
    return new Promise<number>((resolve) => {
      const sent = request(
        {
          host: TARGET.hostname,
          port: TARGET.port,
          path: `/api/checks/${checkId}/events`,
          headers: { cookie },
        },
        (reply) => {
          resolve(reply.statusCode ?? 0);
          setTimeout(() => sent.destroy(), 3_000);
          reply.on("error", () => undefined);
          reply.resume();
        },
      );
      sent.on("error", () => resolve(0));
      sent.end();
    });
  });
  const statuses = await Promise.all(open);
  const taken = statuses.filter((status) => status === 200).length;
  report(taken <= 10, "opening 30 live connections at once", `${taken} let in`);
}

async function tryGuessing(email: string) {
  let refused = 0;
  for (let index = 0; index < 12; index++) {
    const { status } = await send(
      "/api/auth/sign-in/email",
      { email, password: `Wrong-guess-${index}!` },
      { headers: { "x-forwarded-for": `203.0.113.${index}, 198.51.100.7` } },
    );
    if (status === 429) refused += 1;
  }
  report(
    refused >= 6,
    "guessing a password from fake addresses",
    `${refused} of 12 refused`,
  );
}

async function tryBigBody() {
  const reply = await ask("/new", {
    method: "POST",
    headers: {
      "content-type": "text/plain;charset=UTF-8",
      "next-action": "0".repeat(42),
      origin: TARGET.origin,
    },
    body: "x".repeat(3_000_000),
  }).catch(() => ({ status: 413 }));
  report(reply.status >= 400, "sending a 3 MB form", `${reply.status}`);
}

async function confirm(email: string) {
  const text = await readFile(`.data/outbox/${email}.txt`, "utf8");
  const link = new URL(/https?:\S+/.exec(text)![0]);
  await ask(link.pathname + link.search);
}

async function cleanUp() {
  for (const email of made) await db.delete(user).where(eq(user.email, email));
}

try {
  await db.delete(rateLimit);
  const victim = await signUp("victim");
  const attacker = await signUp("attacker");
  const locked = await ask("/new", { cookie: attacker.cookie });
  report(
    locked.status === 307,
    "using Jinx before confirming the email",
    `${locked.status}`,
  );
  await Promise.all([confirm(victim.email), confirm(attacker.email)]);

  const check = await addCheck(victim.id);
  await Promise.all([tryHeaders(), tryHiddenFiles(), tryRedirects()]);
  await tryOtherSites();
  await tryStrangers(victim, attacker, check);
  await tryProfile(attacker);
  await tryBigBody();
  await tryFlood(victim.cookie, check.checkId);
  await db.delete(rateLimit);
  await tryGuessing(victim.email);
} finally {
  await cleanUp();
  await db.delete(rateLimit);
}
console.log(`${results.filter(Boolean).length} of ${results.length} safe`);
process.exit(results.every(Boolean) ? 0 : 1);
