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
  type Closed,
  closedAllowance,
  workOutAllowance,
} from "@/lib/allowance";
import { AI_SERVICES } from "@/lib/ai-services";
import { findSavedKey } from "./ai-keys";
import { isLetIn } from "./testers";
import type { Viewer } from "./viewer";

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

const isRecent = gt(uses.createdAt, sql`now() - interval '24 hours'`);
const isForgotten = lt(uses.createdAt, sql`now() - interval '2 days'`);

const PER_KEY = Number(process.env.OWN_KEY_CHECKS_PER_DAY || 15);
const AT_ONCE = 2;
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

type Access =
  { closed: Closed; owner?: undefined } | { closed?: undefined; owner: string };

async function findAccess({ user }: Viewer): Promise<Access> {
  if (!user) return { closed: "join" };
  if (!(await isLetIn(user.email))) return { closed: "wait" };
  const saved = await findSavedKey(user.id);
  return saved ? { owner: AI_SERVICES[saved.service].name } : { closed: "key" };
}

function isSamePerson({ user, visitor }: Viewer) {
  return or(
    user ? eq(uses.userId, user.id) : undefined,
    visitor ? eq(uses.visitor, visitor) : undefined,
  );
}

async function listUses(
  reader: Pick<Transaction, "select">,
  samePerson: ReturnType<typeof isSamePerson>,
): Promise<Date[]> {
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
  const { closed, owner } = await findAccess(viewer);
  if (closed) return closedAllowance(closed);
  const used = await listUses(db, isSamePerson(viewer));
  return workOutAllowance(used, PER_KEY, new Date(), owner);
}

export async function findLimit(
  tx: Transaction,
  viewer: Viewer,
): Promise<string | null> {
  const { closed, owner } = await findAccess(viewer);
  if (closed) return closedAllowance(closed).note;
  await tx.execute(sql`select pg_advisory_xact_lock(4417)`);
  await tx.delete(uses).where(isForgotten);

  const [total] = await tx
    .select({ value: count() })
    .from(uses)
    .where(isRecent);
  if ((total?.value ?? 0) >= IN_TOTAL) {
    return "Jinx is full for today. Please come back in a few hours.";
  }

  const samePerson = isSamePerson(viewer);
  const [mine] = await tx
    .select({
      tried: count(),
      running: sql<number>`count(*) filter (where ${checks.status} in ('queued', 'running'))::int`,
    })
    .from(uses)
    .leftJoin(checks, eq(checks.id, uses.checkId))
    .where(and(isRecent, samePerson));
  if ((mine?.running ?? 0) >= AT_ONCE) {
    return "Two of your checks are still running. Wait for one to finish.";
  }
  if ((mine?.tried ?? 0) >= PER_KEY * 2) {
    return "Too many checks broke today. Please come back tomorrow.";
  }

  const used = await listUses(tx, samePerson);
  const { left, note } = workOutAllowance(used, PER_KEY, new Date(), owner);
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
