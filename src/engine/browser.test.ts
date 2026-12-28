import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, test } from "node:test";
import { chromium, type Browser } from "playwright-core";
import { readPage } from "./browser";

const WORDS = "Pick a free slot and book a meeting with me. ".repeat(10);

const server = createServer((request, response) => {
  if (request.url === "/never.js") return;
  if (request.url === "/silent") return;
  response.writeHead(200, { "content-type": "text/html" });
  response.end(
    `<title>Slots</title><main>${WORDS}</main><script src="/never.js"></script><p>Later</p>`,
  );
});
let browser: Browser;
let address = "";

before(async () => {
  await new Promise<void>((resolve) => server.listen(0, resolve));
  address = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
  browser = await chromium.launch({ channel: "chrome" });
});

after(async () => {
  await browser.close();
  server.closeAllConnections();
  server.close();
});

test("a page is read even when one of its scripts never arrives", async () => {
  const page = await readPage(browser, `${address}/`, false);
  assert.equal(page.state, "open");
  assert.match(page.state === "open" ? page.text : "", /book a meeting/);
});

test("a site that never answers is given up on", async () => {
  const page = await readPage(browser, `${address}/silent`, false);
  assert.deepEqual(page, { state: "shut", note: "Took too long to open" });
});

test("only web pages open, never files or other schemes", async () => {
  for (const url of [
    "file:///etc/passwd",
    "file:///proc/self/environ",
    "chrome://version",
    "view-source:https://example.com",
    "ftp://example.com/x",
    "data:text/html,<h1>hi</h1>",
  ]) {
    const page = await readPage(browser, url, false);
    assert.notEqual(page.state, "open", url);
  }
});
