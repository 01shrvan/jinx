import "server-only";

import { randomUUID } from "node:crypto";
import { claimCheck } from "@/worker/queue";
import { runCheck } from "@/worker/run-check";

const TIME_LIMIT = 280_000;

export async function runNextCheck() {
  if (!process.env.VERCEL) return;
  const worker = `vercel-${randomUUID().slice(0, 8)}`;
  const check = await claimCheck(worker);
  if (check) await runCheck(check, worker, TIME_LIMIT);
}
