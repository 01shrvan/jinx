import { setTimeout as pause } from "node:timers/promises";
import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { db } from "../db";
import { alerts, checks, ideas, sites, user } from "../db/schema";
import { findStart, isNewSince } from "../engine/age";
import { BRAND } from "../lib/brand";
import { canSendMail, sendMail } from "../lib/mail";
import { SITE_URL } from "../lib/site-url";

type NewRival = typeof alerts.$inferSelect;
type FoundSite = typeof sites.$inferSelect;

const isWaiting = and(isNull(alerts.emailedAt), isNull(alerts.seenAt));

async function keepNew(found: FoundSite[], savedAt: Date) {
  const recent: FoundSite[] = [];
  for (const site of found) {
    if (isNewSince(await findStart(site.url), savedAt)) recent.push(site);
    await pause(1_000);
  }
  return recent;
}

export async function findNewRivals(
  ideaId: string,
  checkId: string,
): Promise<NewRival[]> {
  const known = await db
    .select({ key: sites.key })
    .from(sites)
    .innerJoin(checks, eq(checks.id, sites.checkId))
    .where(and(eq(checks.ideaId, ideaId), ne(checks.id, checkId)));
  const knownKeys = new Set(known.map((site) => site.key));

  const current = await db
    .select()
    .from(sites)
    .where(and(eq(sites.checkId, checkId), eq(sites.match, "same")));
  const [idea] = await db
    .select({ savedAt: ideas.createdAt })
    .from(ideas)
    .where(eq(ideas.id, ideaId));
  if (!idea) return [];

  const fresh = await keepNew(
    current.filter((site) => !knownKeys.has(site.key)),
    idea.savedAt,
  );
  if (fresh.length === 0) return [];

  return db
    .insert(alerts)
    .values(
      fresh.map((site) => ({
        ideaId,
        checkId,
        key: site.key,
        name: site.name,
        url: site.url,
        quote: site.proofs?.[0]?.quote,
      })),
    )
    .onConflictDoNothing()
    .returning();
}

export async function emailNewRivals(ideaId: string) {
  if (!canSendMail()) return;

  const unsent = await db
    .select()
    .from(alerts)
    .where(and(eq(alerts.ideaId, ideaId), isWaiting));
  const [owner] = await db
    .select({ email: user.email, idea: ideas.text })
    .from(ideas)
    .innerJoin(user, eq(user.id, ideas.userId))
    .where(and(eq(ideas.id, ideaId), eq(user.emailVerified, true)));
  if (!owner || unsent.length === 0) return;

  await sendMail({
    to: owner.email,
    subject: `${BRAND} | someone new is doing your idea`,
    letter: {
      title: "Someone new is doing your idea",
      intro: owner.idea,
      items: unsent,
      button: {
        label: "See what they built",
        url: `${SITE_URL}/ideas?view=new`,
      },
      note: "You get this because you saved this idea on Jinx.",
    },
    key: unsent
      .map((alert) => alert.id)
      .sort()
      .join("-"),
  });

  await db
    .update(alerts)
    .set({ emailedAt: new Date() })
    .where(
      inArray(
        alerts.id,
        unsent.map((alert) => alert.id),
      ),
    );
}

export async function emailWaitingAlerts() {
  if (!canSendMail()) return;
  const waiting = await db
    .selectDistinct({ ideaId: alerts.ideaId })
    .from(alerts)
    .where(isWaiting);
  for (const { ideaId } of waiting) await emailNewRivals(ideaId);
}
