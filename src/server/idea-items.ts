import "server-only";

import { cache } from "react";
import type { IdeaItem, NewRival } from "@/lib/idea-item";
import { findRivals, listIdeas, listUnseenAlerts } from "./checks";
import { getViewer } from "./viewer";

const formatDate = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "short",
  timeZone: "Asia/Kolkata",
}).format;

export const loadIdeas = cache(async () => {
  const viewer = await getViewer();
  const [rows, alerts] = await Promise.all([
    listIdeas(viewer),
    listUnseenAlerts(viewer),
  ]);
  const found = await findRivals(rows.map((row) => row.check.id));

  const ideas = rows.map(({ idea, check }): IdeaItem => {
    const matches = found.get(check.id);
    return {
      id: idea.id,
      text: idea.text,
      watching: idea.watching,
      checkId: check.id,
      status: check.status,
      date: formatDate(check.createdAt),
      verdict: check.verdict,
      wasSearched: check.needs !== null,
      same: matches?.same ?? 0,
      part: matches?.part ?? 0,
      rivals: matches?.closest ?? [],
      fresh: alerts.filter(({ alert }) => alert.ideaId === idea.id).length,
    };
  });
  const rivals = alerts.map(({ alert, idea }): NewRival => ({
    id: alert.id,
    name: alert.name,
    url: alert.url,
    quote: alert.quote,
    idea,
    checkId: alert.checkId,
  }));
  return { user: viewer.user, ideas, rivals };
});
