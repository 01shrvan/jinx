import "server-only";

import { createHmac } from "node:crypto";
import { and, count, eq, gt, or, sql } from "drizzle-orm";
import { headers } from "next/headers";
import type { db } from "@/db";
import { checks, ideas } from "@/db/schema";
import type { Viewer } from "./viewer";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const PER_PERSON = Number(process.env.FREE_CHECKS_PER_DAY || 3);
const IN_TOTAL = Number(process.env.TOTAL_CHECKS_PER_DAY || 100);

export async function hashAddress(): Promise<string | null> {
  const forwarded = (await headers()).get("x-forwarded-for");
  const address = forwarded?.split(",")[0]?.trim();
  if (!address) return null;
  return createHmac("sha256", process.env.BETTER_AUTH_SECRET ?? "")
    .update(address)
    .digest("hex");
}

export async function findLimit(
  tx: Transaction,
  { user, visitor }: Viewer,
  addressHash: string | null,
): Promise<string | null> {
  await tx.execute(sql`select pg_advisory_xact_lock(4417)`);
  const isToday = and(
    eq(checks.reason, "asked"),
    gt(checks.createdAt, sql`now() - interval '24 hours'`),
  );

  const [total] = await tx
    .select({ value: count() })
    .from(checks)
    .where(isToday);
  if ((total?.value ?? 0) >= IN_TOTAL) {
    return "Today's free checks are all used up. Please come back tomorrow.";
  }

  const samePerson = or(
    user ? eq(ideas.userId, user.id) : undefined,
    visitor ? eq(ideas.visitor, visitor) : undefined,
    addressHash ? eq(ideas.addressHash, addressHash) : undefined,
  );
  const [mine] = await tx
    .select({ value: count() })
    .from(checks)
    .innerJoin(ideas, eq(ideas.id, checks.ideaId))
    .where(and(isToday, samePerson));
  if ((mine?.value ?? 0) >= PER_PERSON) {
    return `You get ${PER_PERSON} free checks a day and today's are used. Try again tomorrow.`;
  }
  return null;
}
