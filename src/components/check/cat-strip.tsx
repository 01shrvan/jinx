import { CatFace, type CatMood } from "@/components/common/cat";
import type { AgentName } from "@/engine/check";
import { AGENTS } from "@/lib/agents";
import type { CheckState, Step } from "@/lib/check-state";
import { cn } from "@/lib/utils";

type Status = { mood: CatMood; text: string; count: number };

function describeSteps(steps: Step[], isOver: boolean, job: string): Status {
  const count = steps.reduce((sum, step) => sum + (step.count ?? 0), 0);
  const current = steps.findLast((step) => !step.done);
  if (current && !isOver) return { mood: "working", text: current.text, count };

  const last = steps.at(-1);
  if (!last) return { mood: "asleep", text: job, count };
  const text = last.failed ? "Had some trouble" : last.text;
  return { mood: "done", text, count };
}

function describeAgent(
  state: CheckState,
  name: AgentName,
  job: string,
): Status {
  const isOver = state.verdict !== null || state.failed;
  const opened = state.sites.filter((site) => site.state === "open").length;
  const opening = state.sites.filter((site) => site.state === "opening").length;

  if (name === "opener" && opened + opening > 0) {
    const isOpening = opening > 0 && !isOver;
    return {
      mood: isOpening ? "working" : "done",
      text: isOpening ? `Opening ${opening} more` : `Opened ${opened} sites`,
      count: opened,
    };
  }
  const own = state.steps.filter((step) => step.agent === name);
  return describeSteps(own, isOver, job);
}

export function CatStrip({ state }: { state: CheckState }) {
  return (
    <div className="@container">
      <ul className="max-@3xl:divide-y grid divide-line overflow-hidden rounded-md border border-line bg-box @3xl:grid-cols-5 @3xl:divide-x">
        {AGENTS.map((agent) => {
          const { mood, text, count } = describeAgent(
            state,
            agent.name,
            agent.job,
          );
          return (
            <li
              key={agent.name}
              className="flex min-w-0 gap-3 p-3.5 @3xl:flex-col"
            >
              <span
                className={cn(
                  "relative block size-13 shrink-0 overflow-hidden rounded-md transition-colors duration-700",
                  mood === "asleep" ? "bg-spark-deep" : "bg-spark",
                )}
              >
                <CatFace
                  agent={agent.name}
                  mood={mood}
                  className="absolute inset-x-0 top-1.5 w-full"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-baseline justify-between gap-2 text-[15px] font-medium">
                  {agent.title}
                  {count > 0 && (
                    <span className="text-[13px] font-normal text-whisper tabular-nums">
                      {count}
                    </span>
                  )}
                </p>
                <p
                  className={cn(
                    "mt-0.5 line-clamp-2 min-h-[2.8em] text-[13px] leading-[1.4] transition-colors duration-500",
                    mood === "working" ? "text-words" : "text-whisper",
                  )}
                >
                  {text}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
