import { eq } from "drizzle-orm";
import { db } from "../db";
import { checks, events, sites } from "../db/schema";
import type { CheckEvent } from "../engine/check";

export async function saveEvent(checkId: string, event: CheckEvent) {
  const { type, ...data } = event;

  await db.transaction(async (tx) => {
    if (event.type === "plan") {
      await tx
        .update(checks)
        .set({ job: event.job, needs: event.needs })
        .where(eq(checks.id, checkId));
    }

    if (event.type === "site") {
      const { site } = event;
      await tx
        .insert(sites)
        .values({ checkId, ...site })
        .onConflictDoUpdate({
          target: [sites.checkId, sites.key],
          set: {
            host: site.host,
            url: site.url,
            state: site.state,
            note: site.note,
            screenshot: site.screenshot,
            match: site.match,
            why: site.why,
            proofs: site.proofs,
          },
        });
    }

    if (event.type === "complaints") {
      await tx
        .update(checks)
        .set({ complaints: event.complaints })
        .where(eq(checks.id, checkId));
    }

    if (event.type === "verdict") {
      await tx
        .update(checks)
        .set({
          status: "done",
          verdict: event.verdict,
          gap: event.gap,
          seconds: event.seconds,
          error: null,
          leaseUntil: null,
          finishedAt: new Date(),
        })
        .where(eq(checks.id, checkId));
    }

    await tx.insert(events).values({ checkId, type, data });
  });
}
