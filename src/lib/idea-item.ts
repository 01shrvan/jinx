import type { CheckStatus } from "@/db/schema";

export type Rival = {
  name: string;
  host: string;
  url: string;
  picture: string | null;
};

export type IdeaItem = {
  id: string;
  text: string;
  watching: boolean;
  checkId: string;
  status: CheckStatus;
  date: string;
  same: number;
  part: number;
  fresh: number;
  verdict: string | null;
  wasSearched: boolean;
  rivals: Rival[];
};

export type NewRival = {
  id: string;
  name: string;
  url: string;
  quote: string | null;
  idea: string;
  checkId: string;
};

export function describeIdea(idea: IdeaItem): string {
  const { status, same, part, wasSearched } = idea;
  if (status === "queued") return "Waiting to start";
  if (status === "running") return "Checking now";
  if (status === "failed") return "Didn't finish";
  if (!wasSearched) return "Needs a clearer idea";
  if (same + part === 0) return "Found nobody doing this";
  if (same === 0) return `${part} doing part of it`;
  return `${same} doing the same thing`;
}
