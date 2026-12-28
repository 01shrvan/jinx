import { timingSafeEqual } from "node:crypto";
import { after } from "next/server";
import { runNextCheck } from "@/server/run-next-check";
import { emailWaitingAlerts } from "@/worker/alerts";
import { failAbandoned, queueWatchedIdeas } from "@/worker/queue";
import { logProblem } from "@/worker/run-check";

export const maxDuration = 300;

const AT_ONCE = 3;

function isAllowed(request: Request): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const sent = Buffer.from(request.headers.get("authorization") ?? "");
  return expected.length === sent.length && timingSafeEqual(expected, sent);
}

export async function GET(request: Request) {
  if (!isAllowed(request)) return new Response("Not found", { status: 404 });
  await failAbandoned();
  await queueWatchedIdeas();
  await emailWaitingAlerts().catch(logProblem);
  after(() => Promise.all(Array.from({ length: AT_ONCE }, runNextCheck)));
  return new Response(null, { status: 204 });
}
