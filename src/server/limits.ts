import "server-only";

import { createHmac } from "node:crypto";
import { and, count, eq, gt, or, sql } from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { checks, ideas, removals } from "@/db/schema";
import type { Viewer } from "./viewer";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const isToday = and(
  eq(checks.reason, "asked"),
  gt(checks.createdAt, sql`now() - interval '24 hours'`),
);

const PER_PERSON = Number(process.env.FREE_CHECKS_PER_DAY || 3);
const REMOVALS_PER_DAY = 5;
const IN_TOTAL = Number(process.env.TOTAL_CHECKS_PER_DAY || 100);

export async function hashAddress(): Promise<string | null> {
  const forwarded = (await headers()).get("x-forwarded-for");
  const address = forwarded?.split(",").at(-1)?.trim();
  if (!address) return null;

  const secret = process.env.BETTER_AUTH_SECRET;
  if (!secret) throw new Error("BETTER_AUTH_SECRET is missing");
  return createHmac("sha256", secret).update(address).digest("hex");
}

async function countUsed(
  reader: Pick<Transaction, "select">,
  { user, visitor }: Viewer,
  addressHash: string | null,
): Promise<number> {
  const samePerson = or(
    user ? eq(ideas.userId, user.id) : undefined,
    visitor ? eq(ideas.visitor, visitor) : undefined,
    addressHash ? eq(ideas.addressHash, addressHash) : undefined,
  );
  if (!samePerson) return 0;
  const [mine] = await reader
    .select({ value: count() })
    .from(checks)
    .innerJoin(ideas, eq(ideas.id, checks.ideaId))
    .where(and(isToday, samePerson));
  return mine?.value ?? 0;
}

export async function describeAllowance(viewer: Viewer): Promise<string> {
  const used = await countUsed(db, viewer, await hashAddress());
  const left = Math.max(0, PER_PERSON - used);
  return `${left} of ${PER_PERSON} checks left today`;
}

export async function findLimit(
  tx: Transaction,
  { user, visitor }: Viewer,
  addressHash: string | null,
): Promise<string | null> {
  await tx.execute(sql`select pg_advisory_xact_lock(4417)`);

  const [total] = await tx
    .select({ value: count() })
    .from(checks)
    .where(isToday);
  if ((total?.value ?? 0) >= IN_TOTAL) {
    return "Today's free checks are all used up. Please come back tomorrow.";
  }

  const used = await countUsed(tx, { user, visitor }, addressHash);
  if (used >= PER_PERSON) {
    return `You get ${PER_PERSON} free checks a day and today's are used. Try again tomorrow.`;
  }
  return null;
}

export async function hasAskedTooOften(
  addressHash: string | null,
  email: string,
): Promise<boolean> {
  const [sent] = await db
    .select({ value: count() })
    .from(removals)
    .where(
      and(
        gt(removals.createdAt, sql`now() - interval '24 hours'`),
        or(
          eq(removals.email, email),
          addressHash ? eq(removals.addressHash, addressHash) : undefined,
        ),
      ),
    );
  return (sent?.value ?? 0) >= REMOVALS_PER_DAY;
}
