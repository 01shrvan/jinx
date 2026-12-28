import { Pill } from "@/components/common/pill";
import type { IdeaItem } from "@/lib/idea-item";

export function IdeaPills({ idea }: { idea: IdeaItem }) {
  const { status, same, part, fresh } = idea;
  if (status === "queued") return <Pill tone="quiet">Waiting</Pill>;
  if (status === "running") return <Pill tone="busy">Checking now</Pill>;
  if (status === "failed") return <Pill tone="quiet">Didn&apos;t finish</Pill>;
  if (!idea.wasSearched) return <Pill tone="quiet">Not checked</Pill>;

  return (
    <span className="flex flex-wrap gap-1.5">
      {fresh > 0 && <Pill tone="busy">{fresh} new</Pill>}
      {same > 0 && <Pill tone="same">{same} same thing</Pill>}
      {part > 0 && <Pill tone="part">{part} part of it</Pill>}
      {same + part === 0 && <Pill tone="clear">Nobody found</Pill>}
    </span>
  );
}
