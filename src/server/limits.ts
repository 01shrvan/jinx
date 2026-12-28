import "server-only";

import { createHmac } from "node:crypto";
import {
  and,
  asc,
  count,
  eq,
  gt,
  isNotNull,
  isNull,
  lt,
  ne,
  or,
  sql,
} from "drizzle-orm";
import { headers } from "next/headers";
import { db } from "@/db";
import { checks, removals, uses } from "@/db/schema";
import {
  type Allowance,
  closedAllowance,
  workOutAllowance,
} from "@/lib/allowance";
import { canStartChecks, describeClosed } from "@/lib/open-to";
import type { Viewer } from "./viewer";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const isRecent = gt(uses.createdAt, sql`now() - interval '24 hours'`);
const isForgotten = lt(uses.createdAt, sql`now() - interval '2 days'`);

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

async function listUses(
  reader: Pick<Transaction, "select">,
  { user, visitor }: Viewer,
  addressHash: string | null,
): Promise<Date[]> {
  const samePerson = or(
    user ? eq(uses.userId, user.id) : undefined,
    visitor ? eq(uses.visitor, visitor) : undefined,
    addressHash ? eq(uses.addressHash, addressHash) : undefined,
  );
  if (!samePerson) return [];
  const rows = await reader
    .select({ createdAt: uses.createdAt })
    .from(uses)
    .leftJoin(checks, eq(checks.id, uses.checkId))
    .where(
      and(
        isRecent,
        samePerson,
        or(isNull(checks.id), ne(checks.status, "failed")),
        or(
          isNull(checks.id),
          ne(checks.status, "done"),
          isNotNull(checks.needs),
        ),
      ),
    )
    .orderBy(asc(uses.createdAt));
  return rows.map((row) => row.createdAt);
}

export async function getAllowance(viewer: Viewer): Promise<Allowance> {
  const email = viewer.user?.email;
  if (!canStartChecks(email)) return closedAllowance(describeClosed(email));
  const used = await listUses(db, viewer, await hashAddress());
  return workOutAllowance(used, PER_PERSON);
}

export async function findLimit(
  tx: Transaction,
  viewer: Viewer,
  addressHash: string | null,
): Promise<string | null> {
  await tx.execute(sql`select pg_advisory_xact_lock(4417)`);
  await tx.delete(uses).where(isForgotten);

  const [total] = await tx
    .select({ value: count() })
    .from(uses)
    .where(isRecent);
  if ((total?.value ?? 0) >= IN_TOTAL) {
    return "Jinx is out of free checks for now. Please come back in a few hours.";
  }

  const used = await listUses(tx, viewer, addressHash);
  const { left, note } = workOutAllowance(used, PER_PERSON);
  return left > 0 ? null : note;
}

export async function recordUse(
  tx: Transaction,
  checkId: string,
  { user, visitor }: Viewer,
  addressHash: string | null,
) {
  await tx
    .insert(uses)
    .values({ checkId, userId: user?.id, visitor, addressHash });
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
