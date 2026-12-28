import { z } from "zod";
import type { Complaint } from "../db/schema";
import { findComments } from "./comments";
import { takeGroup } from "./groups";
import type { Opener } from "./opener";
import { complaintsPrompt } from "./prompts";
import { rankSites } from "./rank";
import { pageContains, squash } from "./text";
import { limitedTo } from "./time";
import type { Run } from "./types";

const RIVALS_TO_ASK_ABOUT = 6;
const LISTEN_TIME = 35_000;
const QUESTION_LETTERS = 3_000;

const complaintsSchema = z.object({
  complaints: z.array(z.object({ index: z.number(), quote: z.string() })),
});

export async function listen(run: Run, opener: Opener): Promise<Complaint[]> {
  const rivals = rankSites(opener.sites)
    .filter((site) => site.match === "same" || site.match === "part")
    .slice(0, RIVALS_TO_ASK_ABOUT);
  if (rivals.length === 0) return [];

  const signal = limitedTo(LISTEN_TIME, run.signal);
  await run.step("listener", "listen", "Reading what people say about them");
  try {
    const comments = takeGroup(await findComments(rivals, signal), {
      most: Infinity,
      room: (run.model.longestPrompt ?? Infinity) - QUESTION_LETTERS,
      size: ({ rival, text }) => rival.length + text.length,
    });
    const answer =
      comments.length > 0
        ? await run.model.ask({
            prompt: complaintsPrompt(
              run.job,
              comments.map((comment) => `${comment.rival}: ${comment.text}`),
            ),
            schema: complaintsSchema,
            signal,
          })
        : { complaints: [] };

    const complaints = answer.complaints.flatMap(({ index, quote }) => {
      const comment = comments[index];
      if (!comment || !pageContains(comment.text, quote)) return [];
      const { rival, source, url } = comment;
      return [{ rival, source, url, quote: squash(quote) }];
    });
    await run.send({ type: "complaints", complaints });

    const word = comments.length === 1 ? "comment" : "comments";
    const summary =
      comments.length === 0
        ? "Found no public comments"
        : `Read ${comments.length} public ${word}`;
    await run.step("listener", "listen", summary, {
      done: true,
      count: complaints.length,
    });
    return complaints;
  } catch {
    await run.step("listener", "listen", "Reading public comments", {
      done: true,
      failed: true,
    });
    return [];
  }
}
