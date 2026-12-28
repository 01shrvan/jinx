import "server-only";

import { eq, type SQL } from "drizzle-orm";
import { db } from "@/db";
import { checks, ideas, sites } from "@/db/schema";
import { deleteScreenshots } from "@/lib/screenshots";

export async function removeIdeas(which: SQL | undefined) {
  if (!which) return;
  const pictures = await db
    .select({ id: sites.screenshot })
    .from(sites)
    .innerJoin(checks, eq(checks.id, sites.checkId))
    .innerJoin(ideas, eq(ideas.id, checks.ideaId))
    .where(which);
  await db.delete(ideas).where(which);
  await deleteScreenshots(pictures.flatMap((picture) => picture.id ?? []));
}
