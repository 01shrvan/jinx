import { z } from "zod";
import { findOwnCheck, readEvents, toStoredEvent } from "@/server/checks";
import { getViewer } from "@/server/viewer";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const STREAM_TIME = 55_000;
const POLL_EVERY = 350;

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = z.uuid().safeParse((await params).id);
  const own = id.success
    ? await findOwnCheck(id.data, await getViewer())
    : null;
  if (!own) return new Response("Not found", { status: 404 });

  const after =
    request.headers.get("last-event-id") ??
    new URL(request.url).searchParams.get("after");
  let lastSeq = Number(after) || 0;
  const endsAt = Date.now() + STREAM_TIME;
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(encoder.encode("retry: 500\n\n"));
      while (!request.signal.aborted && Date.now() < endsAt) {
        const rows = await readEvents(own.check.id, lastSeq);
        for (const row of rows) {
          lastSeq = row.seq;
          const data = JSON.stringify(toStoredEvent(row));
          controller.enqueue(
            encoder.encode(`id: ${row.seq}\ndata: ${data}\n\n`),
          );
        }
        await pause(POLL_EVERY);
      }
      if (!request.signal.aborted) controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "content-type": "text/event-stream",
      "cache-control": "no-store, no-transform",
      "x-accel-buffering": "no",
    },
  });
}
