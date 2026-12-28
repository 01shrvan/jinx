import { after } from "next/server";
import { z } from "zod";
import {
  findOwnCheck,
  isCheckOver,
  readEvents,
  toStoredEvent,
} from "@/server/checks";
import { takeStream } from "@/server/streams";
import { getViewer } from "@/server/viewer";
import { runNextCheck } from "@/server/run-next-check";
import { isCheckWaiting } from "@/worker/queue";

export const dynamic = "force-dynamic";
export const maxDuration = 300;

const STREAM_TIME = 55_000;
const POLL_EVERY = 350;

const seqSchema = z.coerce.number().int().min(0).max(1_000_000).catch(0);
const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const id = z.uuid().safeParse((await params).id);
  const viewer = await getViewer();
  const own = id.success ? await findOwnCheck(id.data, viewer) : null;
  if (!own) return new Response("Not found", { status: 404 });

  const checkId = own.check.id;
  let lastSeq = seqSchema.parse(
    request.headers.get("last-event-id") ??
      new URL(request.url).searchParams.get("after"),
  );
  if (await isCheckOver(checkId)) {
    const missed = await readEvents(checkId, lastSeq);
    if (missed.length === 0) return new Response(null, { status: 204 });
  }

  if (await isCheckWaiting(checkId)) after(runNextCheck);

  const release = takeStream(viewer.user?.id ?? viewer.visitor ?? "");
  if (!release) {
    return new Response("Too many open pages", {
      status: 429,
      headers: { "retry-after": "10" },
    });
  }

  const endsAt = Date.now() + STREAM_TIME;
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      try {
        controller.enqueue(encoder.encode("retry: 500\n\n"));
        while (!request.signal.aborted && Date.now() < endsAt) {
          const isOver = await isCheckOver(checkId);
          for (const row of await readEvents(checkId, lastSeq)) {
            lastSeq = row.seq;
            const data = JSON.stringify(toStoredEvent(row));
            controller.enqueue(
              encoder.encode(`id: ${row.seq}\ndata: ${data}\n\n`),
            );
          }
          if (isOver) break;
          await pause(POLL_EVERY);
        }
        if (!request.signal.aborted) controller.close();
      } finally {
        release();
      }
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
