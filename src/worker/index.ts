import { randomUUID } from "node:crypto";
import { hostname } from "node:os";
import { eq } from "drizzle-orm";
import { client, db } from "../db";
import { removals } from "../db/schema";
import { checkIdea } from "../engine/check";
import { createModel } from "../engine/model";
import { within } from "../engine/time";
import { saveScreenshot } from "../lib/screenshots";
import { emailNewRivals, emailWaitingAlerts, findNewRivals } from "./alerts";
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
const model = createModel();
const TIME_LIMIT = 5 * 60_000;
const MAIL_RETRY = 60 * 60_000;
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
  const timeLimit = setTimeout(() => abort.abort(), TIME_LIMIT);
  const heartbeat = setInterval(async () => {
    const stillOurs = await extendLease(check.id, worker).catch(() => true);
    if (!stillOurs) abort.abort();
  }, 20_000);

  try {
    const hidden = await db
      .select({ host: removals.host })
      .from(removals)
      .where(eq(removals.state, "hidden"));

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
    console.log(`${check.id} done in ${result.seconds}s`);

    if (check.reason === "watch") await tellOwner(check).catch(logProblem);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`${check.id} failed: ${message}`);
    await giveBack(check, message.slice(0, 300));
  } finally {
    clearTimeout(timeLimit);
    clearInterval(heartbeat);
  }
}

async function work() {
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
while (!stopping) {
  try {
    await work();
  } catch (error) {
    console.error(error);
    await pause(3_000);
  }
}
await client.end();
