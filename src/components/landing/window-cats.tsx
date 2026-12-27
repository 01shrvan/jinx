import { AgentPortrait, type CatMood } from "@/components/common/cat";
import { AGENTS } from "@/lib/agents";
import type { CheckState, Step } from "@/lib/check-state";
import { cn } from "@/lib/utils";

type Status = { mood: CatMood; text: string; count: number };

function describe(steps: Step[], isOver: boolean, job: string): Status {
  const count = steps.reduce((sum, step) => sum + (step.count ?? 0), 0);
  const current = steps.findLast((step) => !step.done);
  if (current && !isOver) return { mood: "working", text: current.text, count };

  const last = steps.at(-1);
  if (!last) return { mood: "waiting", text: job, count };
  return { mood: "done", text: last.text, count };
}

export function WindowCats({ state }: { state: CheckState }) {
  const isOver = state.verdict !== null;
  const opened = state.sites.filter((site) => site.state === "open").length;
  const opening = state.sites.filter((site) => site.state === "opening").length;

  return (
    <ul className="grid gap-1">
      {AGENTS.map((agent) => {
        const own = state.steps.filter((step) => step.agent === agent.name);
        let status = describe(own, isOver, agent.job);

        if (agent.name === "opener" && opened + opening > 0) {
          const isOpening = opening > 0 && !isOver;
          status = {
            mood: isOpening ? "working" : "done",
            text: isOpening
              ? `Opening ${opening} more`
              : `Opened ${opened} sites`,
            count: opened,
          };
        }

        const isWorking = status.mood === "working";
        return (
          <li
            key={agent.name}
            className={cn(
              "flex items-center gap-3 rounded-lg p-2 transition-colors",
              isWorking && "bg-sheet/10",
            )}
          >
            <AgentPortrait agent={agent.name} mood={status.mood} />
            <div className="min-w-0 flex-1">
              <p className="flex items-baseline justify-between gap-2 text-[15px] font-medium">
                {agent.title}
                {status.count > 0 && (
                  <span className="text-xs text-sheet/50 tabular-nums">
                    {status.count}
                  </span>
                )}
              </p>
              <p
                className={cn(
                  "line-clamp-2 text-[13px] leading-snug",
                  isWorking ? "text-eye" : "text-sheet/50",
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
