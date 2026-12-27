import { and, eq, isNotNull, notInArray, or } from "drizzle-orm";
import { z } from "zod";
import { db } from "@/db";
import { checks, ideas, sites } from "@/db/schema";
import { loadScreenshot } from "@/lib/screenshots";
import { hiddenHosts } from "@/server/checks";
import { getViewer, ownedBy } from "@/server/viewer";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const parsed = z.uuid().safeParse((await params).id);
  if (!parsed.success) return new Response("Not found", { status: 404 });
  const id = parsed.data;
  const [site] = await db
    .select({ id: sites.id })
    .from(sites)
    .innerJoin(checks, eq(checks.id, sites.checkId))
    .innerJoin(ideas, eq(ideas.id, checks.ideaId))
    .where(
      and(
        eq(sites.screenshot, id),
        or(
          and(
            isNotNull(checks.shareToken),
            notInArray(sites.host, hiddenHosts),
          ),
          ownedBy(await getViewer()),
        ),
      ),
    )
    .limit(1);

  const image = site ? await loadScreenshot(id) : null;
  if (!image) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "private, max-age=3600",
    },
  });
}
