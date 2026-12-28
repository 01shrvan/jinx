import { and, eq, sql } from "drizzle-orm";
import { db } from "../db";
import { aiKeys, checks, events, ideas, sites, user } from "../db/schema";

const MAX_ATTEMPTS = 3;
const isWaiting = sql`${checks.attempts} < ${MAX_ATTEMPTS} and (${checks.status} = 'queued' or (${checks.status} = 'running' and ${checks.leaseUntil} < now()))`;

export type ClaimedCheck = {
  id: string;
  ideaId: string;
  idea: string;
  reason: "asked" | "watch";
  attempts: number;
};

export async function claimCheck(worker: string): Promise<ClaimedCheck | null> {
  return db.transaction(async (tx) => {
    const [next] = await tx
      .select({ id: checks.id })
      .from(checks)
      .where(isWaiting)
      .orderBy(sql`(${checks.reason} = 'watch')`, checks.createdAt)
      .limit(1)
      .for("update", { skipLocked: true });
    if (!next) return null;

    const [claimed] = await tx
      .update(checks)
      .set({
        status: "running",
        worker,
        attempts: sql`${checks.attempts} + 1`,
        leaseUntil: sql`now() + interval '90 seconds'`,
        startedAt: sql`now()`,
      })
      .where(eq(checks.id, next.id))
      .returning();
    if (!claimed) return null;

    const [idea] = await tx
      .select({ text: ideas.text })
      .from(ideas)
      .where(eq(ideas.id, claimed.ideaId));
    if (!idea) return null;

    if (claimed.attempts > 1) {
      await tx.delete(sites).where(eq(sites.checkId, claimed.id));
      await tx.insert(events).values({
        checkId: claimed.id,
        type: "restart",
        data: {},
      });
    }

    return {
      id: claimed.id,
      ideaId: claimed.ideaId,
      idea: idea.text,
      reason: claimed.reason,
      attempts: claimed.attempts,
    };
  });
}

export async function isCheckWaiting(checkId: string): Promise<boolean> {
  return (await db.$count(checks, and(eq(checks.id, checkId), isWaiting))) > 0;
}

export async function extendLease(
  checkId: string,
  worker: string,
): Promise<boolean> {
  const rows = await db
    .update(checks)
    .set({ leaseUntil: sql`now() + interval '90 seconds'` })
    .where(
      and(
        eq(checks.id, checkId),
        eq(checks.worker, worker),
        eq(checks.status, "running"),
      ),
    )
    .returning({ id: checks.id });
  return rows.length > 0;
}

export async function giveBack(
  check: ClaimedCheck,
  error: string,
  problem?: string,
) {
  const isLastTry = Boolean(problem) || check.attempts >= MAX_ATTEMPTS;
  await db
    .update(checks)
    .set({
      status: isLastTry ? "failed" : "queued",
      error,
      leaseUntil: null,
      finishedAt: isLastTry ? new Date() : null,
    })
    .where(eq(checks.id, check.id));
  if (isLastTry) {
    await db.insert(events).values({
      checkId: check.id,
      type: "failed",
      data: problem ? { problem } : {},
    });
  }
}

export async function failAbandoned() {
  const abandoned = await db
    .update(checks)
    .set({ status: "failed", finishedAt: new Date(), error: "Worker stopped" })
    .where(
      sql`${checks.status} = 'running' and ${checks.leaseUntil} < now() and ${checks.attempts} >= ${MAX_ATTEMPTS}`,
    )
    .returning({ id: checks.id });
  for (const { id } of abandoned) {
    await db.insert(events).values({ checkId: id, type: "failed", data: {} });
  }
}

const canRun = sql`exists (
  select 1 from ${aiKeys}
  join ${user} on ${user.id} = ${aiKeys.userId} and ${user.emailVerified}
  where ${aiKeys.userId} = ${ideas.userId}
)`;

export async function queueWatchedIdeas() {
  await db.transaction(async (tx) => {
    const due = await tx
      .select({ id: ideas.id })
      .from(ideas)
      .where(
        sql`${ideas.watching} and ${ideas.nextCheckAt} <= now() and ${canRun}`,
      )
      .limit(20)
      .for("update", { skipLocked: true });
    for (const { id } of due) {
      await tx.insert(checks).values({ ideaId: id, reason: "watch" });
      await tx
        .update(ideas)
        .set({ nextCheckAt: sql`now() + interval '7 days'` })
        .where(eq(ideas.id, id));
    }
  });
}
