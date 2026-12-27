import { CatFace, type CatMood } from "@/components/common/cat";
import type { IdeaItem } from "@/lib/idea-item";
import { cn } from "@/lib/utils";

function pickMood({ status, watching, same }: IdeaItem): CatMood {
  if (status === "running") return "working";
  if (status !== "done") return "asleep";
  if (watching) return "watching";
  return same > 0 ? "done" : "waiting";
}

export function CatTile({ mood }: { mood: CatMood }) {
  return (
    <span
      className={cn(
        "relative block size-12 shrink-0 overflow-hidden rounded-xl",
        mood === "asleep" ? "bg-spark-deep" : "bg-spark",
      )}
    >
      <CatFace mood={mood} className="absolute inset-x-0 top-1 size-full" />
    </span>
  );
}

export function IdeaCat({ idea }: { idea: IdeaItem }) {
  return <CatTile mood={pickMood(idea)} />;
}
