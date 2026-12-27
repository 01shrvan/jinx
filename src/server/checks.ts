import "server-only";

import { and, asc, count, desc, eq, gt, inArray, isNull } from "drizzle-orm";
import { db } from "@/db";
import { alerts, checks, events, ideas, removals, sites } from "@/db/schema";
import { applyEvent, emptyCheck, type StoredEvent } from "@/lib/check-state";
import { ownedBy, type Viewer } from "./viewer";

type EventRow = typeof events.$inferSelect;

export function toStoredEvent(row: EventRow): StoredEvent {
  return { type: row.type, ...row.data } as StoredEvent;
}

export async function readEvents(checkId: string, after = 0) {
  return db
    .select()
    .from(events)
    .where(and(eq(events.checkId, checkId), gt(events.seq, after)))
    .orderBy(asc(events.seq));
}

export async function findOwnCheck(checkId: string, viewer: Viewer) {
  const [row] = await db
    .select({ check: checks, idea: ideas })
    .from(checks)
    .innerJoin(ideas, eq(ideas.id, checks.ideaId))
    .where(and(eq(checks.id, checkId), ownedBy(viewer)));
  return row ?? null;
}

export async function findSharedCheck(token: string) {
  const [row] = await db
    .select({ check: checks, idea: ideas })
    .from(checks)
    .innerJoin(ideas, eq(ideas.id, checks.ideaId))
    .where(and(eq(checks.shareToken, token), eq(checks.status, "done")));
  return row ?? null;
}

export async function loadCheckState(checkId: string) {
  const rows = await readEvents(checkId);
  const state = rows.map(toStoredEvent).reduce(applyEvent, emptyCheck);
  return { state, lastSeq: rows.at(-1)?.seq ?? 0 };
}

export async function hideRemovedSites(
  state: Awaited<ReturnType<typeof loadCheckState>>["state"],
) {
  const hidden = await db
    .select({ host: removals.host })
    .from(removals)
    .where(eq(removals.state, "hidden"));
  const hosts = new Set(hidden.map((row) => row.host));
  return {
    ...state,
    sites: state.sites.filter((site) => !hosts.has(site.host)),
  };
}

export async function listIdeas(viewer: Viewer) {
  const rows = await db
    .select({ idea: ideas, check: checks })
    .from(ideas)
    .innerJoin(checks, eq(checks.ideaId, ideas.id))
    .where(ownedBy(viewer))
    .orderBy(desc(ideas.createdAt), desc(checks.createdAt));

  const latest = new Map<string, (typeof rows)[number]>();
  for (const row of rows) {
    if (!latest.has(row.idea.id)) latest.set(row.idea.id, row);
  }
  return [...latest.values()];
}

export async function countMatches(checkIds: string[]) {
  const counts = new Map<string, { same: number; part: number }>();
  if (checkIds.length === 0) return counts;

  const rows = await db
    .select({ checkId: sites.checkId, match: sites.match, value: count() })
    .from(sites)
    .where(inArray(sites.checkId, checkIds))
    .groupBy(sites.checkId, sites.match);
  for (const { checkId, match, value } of rows) {
    const entry = counts.get(checkId) ?? { same: 0, part: 0 };
    if (match === "same" || match === "part") entry[match] = value;
    counts.set(checkId, entry);
  }
  return counts;
}

export async function listUnseenAlerts(viewer: Viewer) {
  return db
    .select({ alert: alerts, idea: ideas.text })
    .from(alerts)
    .innerJoin(ideas, eq(ideas.id, alerts.ideaId))
    .where(and(ownedBy(viewer), isNull(alerts.seenAt)))
    .orderBy(desc(alerts.createdAt));
}
