import { randomUUID } from "node:crypto";
import { setTimeout as pause } from "node:timers/promises";
import { Sandbox } from "@vercel/sandbox";
import { chromium } from "playwright-core";

const PORT = 3000;
const LIFETIME = 5 * 60_000;
const START_TIME = 25_000;
const PRIVATE_ADDRESSES = [
  "0.0.0.0/8",
  "10.0.0.0/8",
  "100.64.0.0/10",
  "127.0.0.0/8",
  "169.254.0.0/16",
  "172.16.0.0/12",
  "192.168.0.0/16",
];

export async function openCatMachine(snapshotId: string) {
  const machine = await Sandbox.create({
    source: { type: "snapshot", snapshotId },
    region: "sin1",
    resources: { vcpus: 2 },
    ports: [PORT],
    timeout: LIFETIME,
    persistent: false,
    networkPolicy: {
      subnets: { allow: ["0.0.0.0/0"], deny: PRIVATE_ADDRESSES },
    },
  });
  const stop = () => machine.stop().catch(() => undefined);

  try {
    const secret = randomUUID();
    await machine.runCommand({
      cmd: "npx",
      args: [
        "playwright",
        "run-server",
        "--host=0.0.0.0",
        `--port=${PORT}`,
        `--path=/${secret}`,
      ],
      cwd: "/opt/cats",
      env: { PLAYWRIGHT_BROWSERS_PATH: "/opt/cats/browsers" },
      detached: true,
    });

    const address = machine.domain(PORT).replace(/^http/, "ws");
    const giveUpAt = Date.now() + START_TIME;
    for (;;) {
      try {
        const browser = await chromium.connect(`${address}/${secret}`, {
          timeout: 8_000,
        });
        return { browser, stop };
      } catch (error) {
        if (Date.now() > giveUpAt) throw error;
        await pause(400);
      }
    }
  } catch (error) {
    await stop();
    throw error;
  }
}
