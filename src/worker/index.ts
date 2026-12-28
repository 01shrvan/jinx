import { randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { eq } from "drizzle-orm";
import { client, db } from "../db";
import { removals } from "../db/schema";
import { checkIdea } from "../engine/check";
import { KeyProblem, reportProblems } from "../engine/model/key-problem";
import { within } from "../engine/time";
import { saveScreenshot } from "../lib/screenshots";
import { emailNewRivals, emailWaitingAlerts, findNewRivals } from "./alerts";
import { pickModel } from "./pick-model";
import {
  claimCheck,
  extendLease,
  failAbandoned,
  giveBack,
  queueWatchedIdeas,
  type ClaimedCheck,
} from "./queue";
import { saveEvent } from "./save";

const worker = `${hostname()}-${randomUUID().slice(0, 8)}`;
const TIME_LIMIT = 7 * 60_000;
const MAIL_RETRY = 60 * 60_000;
const AT_ONCE = Number(process.env.CHECKS_AT_ONCE || 2);
let stopping = false;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

function logProblem(error: unknown) {
  console.error(error instanceof Error ? error.message : error);
}

async function tellOwner({ id, ideaId }: ClaimedCheck) {
  await findNewRivals(ideaId, id);
  await emailNewRivals(ideaId);
}

async function runCheck(check: ClaimedCheck) {
  const abort = new AbortController();
  const found: { problem?: KeyProblem } = {};
  const timeLimit = setTimeout(() => {
    found.problem ??= new KeyProblem("slow");
    abort.abort();
  }, TIME_LIMIT);
  const heartbeat = setInterval(async () => {
    const stillOurs = await extendLease(check.id, worker).catch(() => true);
    if (!stillOurs) abort.abort();
  }, 20_000);

  try {
    const hidden = await db
      .select({ host: removals.host })
      .from(removals)
      .where(eq(removals.state, "hidden"));

    const model = reportProblems(await pickModel(check.ideaId), (problem) => {
      found.problem ??= problem;
      abort.abort();
    });
    const checking = checkIdea(check.idea, {
      model,
      signal: abort.signal,
      saveScreenshot,
      hiddenHosts: hidden.map((row) => row.host),
      onEvent: async (event) => {
        if (!abort.signal.aborted) await saveEvent(check.id, event);
      },
    });
    const result = await within(TIME_LIMIT + 10_000, checking);
    if (found.problem) throw found.problem;
    console.log(`${check.id} done in ${result.seconds}s`);

    if (check.reason === "watch") await tellOwner(check).catch(logProblem);
  } catch (error) {
    const problem =
      found.problem ?? (error instanceof KeyProblem ? error : undefined);
    const reason = problem ?? error;
    const message = reason instanceof Error ? reason.message : String(reason);
    console.error(`${check.id} failed: ${message}`);
    await giveBack(check, message.slice(0, 300), problem?.message);
  } finally {
    clearTimeout(timeLimit);
    clearInterval(heartbeat);
  }
}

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
    if (check) await runCheck(check);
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
