import { AGENTS } from "@/lib/agents";
import type { Step } from "@/lib/check-state";
import { cn } from "@/lib/utils";
import { AgentPortrait, type CatMood } from "@/components/common/cat";

type AgentStatus = { mood: CatMood; text: string; count: number };

function describeAgent(
  steps: Step[],
  isOver: boolean,
  waitingText: string,
): AgentStatus {
  const count = steps.reduce((sum, step) => sum + (step.count ?? 0), 0);
  const current = steps.findLast((step) => !step.done);
  if (current && !isOver) return { mood: "working", text: current.text, count };

  const last = steps.at(-1);
  if (!last) return { mood: "waiting", text: waitingText, count };
  return {
    mood: "done",
    text: last.failed ? "Had some trouble" : last.text,
    count,
  };
}

export function AgentList({
  steps,
  openedCount,
  openingCount,
  isOver,
}: {
  steps: Step[];
  openedCount: number;
  openingCount: number;
  isOver: boolean;
}) {
  return (
    <ul className="grid gap-1 max-lg:grid-cols-1 sm:max-lg:grid-cols-2">
      {AGENTS.map((agent) => {
        const own = steps.filter((step) => step.agent === agent.name);
        let status = describeAgent(own, isOver, agent.job);

        if (agent.name === "opener" && openedCount + openingCount > 0) {
          const isOpening = openingCount > 0 && !isOver;
          status = {
            mood: isOpening ? "working" : "done",
            text: isOpening
              ? `Opening ${openingCount} more`
              : `Opened ${openedCount} sites`,
            count: openedCount,
          };
        }

        return (
          <li
            key={agent.name}
            className={cn(
              "flex items-center gap-3 rounded-lg p-2 transition-colors",
              status.mood === "working" && "bg-sheet",
            )}
          >
            <AgentPortrait agent={agent.name} mood={status.mood} />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-2 text-[15px] font-medium">
                {agent.title}
                {status.count > 0 && (
                  <span className="text-xs text-pencil tabular-nums">
                    {status.count}
                  </span>
                )}
              </p>
              <p
                className={cn(
                  "line-clamp-2 text-[13px] leading-snug",
                  status.mood === "working" ? "text-moss-deep" : "text-pencil",
                )}
              >
                {status.text}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
