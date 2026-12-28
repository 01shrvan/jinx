import { eq } from "drizzle-orm";
import { db } from "../db";
import { removals } from "../db/schema";
import { checkIdea } from "../engine/check";
import { KeyProblem, reportProblems } from "../engine/model/key-problem";
import { within } from "../engine/time";
import { saveScreenshot } from "../lib/screenshots";
import { emailNewRivals, findNewRivals } from "./alerts";
import { pickModel } from "./pick-model";
import { extendLease, giveBack, type ClaimedCheck } from "./queue";
import { saveEvent } from "./save";

export function logProblem(error: unknown) {
  console.error(error instanceof Error ? error.message : error);
}

async function tellOwner({ id, ideaId }: ClaimedCheck) {
  await findNewRivals(ideaId, id);
  await emailNewRivals(ideaId);
}

export async function runCheck(
  check: ClaimedCheck,
  worker: string,
  timeLimit: number,
) {
  const abort = new AbortController();
  const found: { problem?: KeyProblem } = {};
  const alarm = setTimeout(() => {
    found.problem ??= new KeyProblem("slow");
    abort.abort();
  }, timeLimit);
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
    const result = await within(timeLimit + 5_000, checking);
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
    clearTimeout(alarm);
    clearInterval(heartbeat);
  }
}
