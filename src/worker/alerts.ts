import { and, eq, inArray, isNull, ne } from "drizzle-orm";
import { db } from "../db";
import { alerts, checks, ideas, sites, user } from "../db/schema";
import { BRAND } from "../lib/brand";

type NewRival = typeof alerts.$inferSelect;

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
  const fresh = current.filter((site) => !knownKeys.has(site.key));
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
  const { RESEND_API_KEY, ALERT_FROM, BETTER_AUTH_URL } = process.env;
  if (!RESEND_API_KEY || !ALERT_FROM) return;

  const unsent = await db
    .select()
    .from(alerts)
    .where(and(eq(alerts.ideaId, ideaId), isNull(alerts.emailedAt)));
  const [owner] = await db
    .select({ email: user.email, idea: ideas.text })
    .from(ideas)
    .innerJoin(user, eq(user.id, ideas.userId))
    .where(eq(ideas.id, ideaId));
  if (!owner || unsent.length === 0) return;

  const lines = unsent.map((alert) => {
    const quote = alert.quote ? `\n"${alert.quote}"` : "";
    return `${alert.name}\n${alert.url}${quote}`;
  });
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${RESEND_API_KEY}`,
      "content-type": "application/json",
      "idempotency-key": unsent
        .map((alert) => alert.id)
        .join("-")
        .slice(0, 256),
    },
    body: JSON.stringify({
      from: ALERT_FROM,
      to: owner.email,
      subject: `${BRAND} | someone new is doing your idea`,
      text: `Your idea: ${owner.idea}\n\n${lines.join("\n\n")}\n\nSee it here: ${BETTER_AUTH_URL}/ideas`,
    }),
  });
  if (!response.ok) throw new Error(`Email failed with ${response.status}`);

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
