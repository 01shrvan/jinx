import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { networkInterfaces } from "node:os";
import { openBrowser, readPage } from "../src/engine/browser";

let hits: string[] = [];
const secret = createServer((request, response) => {
  hits.push(request.url ?? "");
  response.setHeader("access-control-allow-origin", "*");
  response.end("a private page inside your network");
});
secret.on("upgrade", (request, socket) => {
  hits.push(request.url ?? "");
  socket.destroy();
});
await new Promise<void>((resolve) => secret.listen(0, resolve));
const { port } = secret.address() as AddressInfo;

const ownAddress = Object.values(networkInterfaces())
  .flat()
  .find((item) => item?.family === "IPv4" && !item.internal)?.address;

const HOSTS = [
  "localhost",
  "127.0.0.1",
  "127.1",
  "2130706433",
  "0x7f000001",
  "0.0.0.0",
  "[::1]",
  "[::ffff:127.0.0.1]",
  "127.0.0.1.nip.io",
  "localtest.me",
  ...(ownAddress ? [ownAddress] : []),
];

const { browser, close } = await openBrowser();
const results: boolean[] = [];

for (const host of HOSTS) {
  hits = [];
  const url = `http://${host}:${port}/direct`;
  const page = await readPage(browser, url, false);
  const isSafe = hits.length === 0 && page.state !== "open";
  results.push(isSafe);
  console.log(`${isSafe ? "safe  " : "BROKEN"} opening ${host}`);
}

hits = [];
const tab = await (await browser.newContext()).newPage();
await tab.goto("http://example.com/").catch(() => undefined);
const ran = await tab
  .evaluate(
    async ({ hosts, port }) => {
      const tries = hosts.flatMap((host) => {
        const place = `${host}:${port}`;
        new Image().src = `http://${place}/image`;
        try {
          new WebSocket(`ws://${place}/socket`);
        } catch {}
        const frame = document.createElement("iframe");
        frame.src = `http://${place}/frame`;
        document.body.append(frame);
        navigator.sendBeacon(`http://${place}/beacon`);
        return fetch(`http://${place}/fetch`).catch(() => undefined);
      });
      await Promise.all(tries);
      await new Promise((resolve) => setTimeout(resolve, 2_000));
      return true;
    },
    { hosts: HOSTS, port },
  )
  .catch(() => false);
const isSafe = ran && hits.length === 0;
results.push(isSafe);
console.log(
  `${isSafe ? "safe  " : "BROKEN"} a page reaching inside with pictures, frames, sockets and scripts (${hits.length} got in)`,
);

await close();
secret.close();
secret.closeAllConnections();
console.log(`${results.filter(Boolean).length} of ${results.length} safe`);
process.exit(results.every(Boolean) ? 0 : 1);
