import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gt,
  inArray,
  isNotNull,
  isNull,
} from "drizzle-orm";
import { db } from "@/db";
import { alerts, checks, events, ideas, removals, sites } from "@/db/schema";
import { applyEvent, emptyCheck, type StoredEvent } from "@/lib/check-state";
import { summarise } from "@/lib/share-summary";
import type { Rival } from "@/lib/idea-item";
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

export async function isCheckOver(checkId: string): Promise<boolean> {
  const [check] = await db
    .select({ status: checks.status })
    .from(checks)
    .where(eq(checks.id, checkId));
  return check?.status !== "queued" && check?.status !== "running";
}

export const hiddenHosts = db
  .select({ host: removals.host })
  .from(removals)
  .where(eq(removals.state, "hidden"));

export async function hideRemovedSites(
  state: Awaited<ReturnType<typeof loadCheckState>>["state"],
) {
  const hosts = new Set((await hiddenHosts).map((row) => row.host));
  const sites = state.sites.filter((site) => !hosts.has(site.host));
  const namesHidden = state.sites.some(
    ({ host, name }) => hosts.has(host) && state.verdict?.includes(name),
  );
  return {
    ...state,
    sites,
    verdict: namesHidden ? summarise(sites) : state.verdict,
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

export async function findRivals(checkIds: string[]) {
  const found = new Map<
    string,
    { same: number; part: number; closest: Rival[] }
  >();
  if (checkIds.length === 0) return found;

  const rows = await db
    .select({
      checkId: sites.checkId,
      match: sites.match,
      name: sites.name,
      host: sites.host,
      url: sites.url,
      picture: sites.screenshot,
    })
    .from(sites)
    .where(
      and(
        inArray(sites.checkId, checkIds),
        inArray(sites.match, ["same", "part"]),
      ),
    )
    .orderBy(desc(sites.match), asc(sites.position));

  for (const { checkId, match, ...rival } of rows) {
    const entry = found.get(checkId) ?? { same: 0, part: 0, closest: [] };
    entry[match === "same" ? "same" : "part"] += 1;
    if (entry.closest.length < 4) entry.closest.push(rival);
    found.set(checkId, entry);
  }
  return found;
}

export async function listUnseenAlerts(viewer: Viewer) {
  return db
    .select({ alert: alerts, idea: ideas.text })
    .from(alerts)
    .innerJoin(ideas, eq(ideas.id, alerts.ideaId))
    .where(and(ownedBy(viewer), isNull(alerts.seenAt)))
    .orderBy(desc(alerts.createdAt));
}
