import { randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { client } from "../db";
import { emailWaitingAlerts } from "./alerts";
import { claimCheck, failAbandoned, queueWatchedIdeas } from "./queue";
import { logProblem, runCheck } from "./run-check";

const worker = `${hostname()}-${randomUUID().slice(0, 8)}`;
const TIME_LIMIT = 7 * 60_000;
const MAIL_RETRY = 60 * 60_000;
const AT_ONCE = Number(process.env.CHECKS_AT_ONCE || 2);
let stopping = false;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function lookAfterQueue() {
  let lastSweep = 0;
  let lastMailRetry = Date.now();
  while (!stopping) {
    if (Date.now() - lastSweep > 60_000) {
      lastSweep = Date.now();
      await failAbandoned();
      await queueWatchedIdeas();
    }
    if (Date.now() - lastMailRetry > MAIL_RETRY) {
      lastMailRetry = Date.now();
      await emailWaitingAlerts().catch(logProblem);
    }
    await pause(700);
  }
}

async function work() {
  while (!stopping) {
    const check = await claimCheck(worker);
    if (check) await runCheck(check, worker, TIME_LIMIT);
    else await pause(700);
  }
}

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.on(signal, () => {
    stopping = true;
  });
}

console.log(`worker ${worker} is ready`);
async function keepGoing(job: () => Promise<void>) {
  while (!stopping) {
    try {
      await job();
    } catch (error) {
      console.error(error);
      await pause(3_000);
    }
  }
}

await Promise.all([
  keepGoing(lookAfterQueue),
  ...Array.from({ length: AT_ONCE }, () => keepGoing(work)),
]);
await client.end();
