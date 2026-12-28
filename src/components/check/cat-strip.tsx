import { CatFace, type CatMood } from "@/components/common/cat";
import type { AgentName } from "@/engine/check";
import { AGENTS } from "@/lib/agents";
import type { CheckState, Step } from "@/lib/check-state";
import { countOf } from "@/lib/count-of";
import { cn } from "@/lib/utils";

type Status = { mood: CatMood; text: string; count: number };

function describeSteps(steps: Step[], isOver: boolean): Status {
  const count = steps.reduce((sum, step) => sum + (step.count ?? 0), 0);
  const current = steps.findLast((step) => !step.done);
  if (current && !isOver) return { mood: "working", text: current.text, count };

  const last = steps.at(-1);
  if (!last) {
    const text = isOver ? "Wasn't needed this time" : "Waiting its turn";
    return { mood: "asleep", text, count };
  }
  const text = last.failed ? "Had some trouble" : last.text;
  return { mood: "done", text, count };
}

function describeAgent(state: CheckState, name: AgentName): Status {
  const isOver = state.verdict !== null || state.failed;
  const opened = state.sites.filter((site) => site.state === "open").length;
  const opening = state.sites.filter((site) => site.state === "opening").length;

  if (name === "opener" && opened + opening > 0) {
    const isOpening = opening > 0 && !isOver;
    return {
      mood: isOpening ? "working" : "done",
      text: isOpening
        ? `Opening ${opening} more`
        : `Opened ${countOf(opened, "site")}`,
      count: opened,
    };
  }
  const own = state.steps.filter((step) => step.agent === name);
  return describeSteps(own, isOver);
}

export function CatStrip({ state }: { state: CheckState }) {
  const cats = AGENTS.map((agent) => ({
    ...agent,
    ...describeAgent(state, agent.name),
  }));
  const busiest = cats.findLast((cat) => cat.mood === "working");

  return (
    <div>
      <ul className="grid grid-cols-5 gap-x-3 md:gap-x-8">
        {cats.map(({ name, title, mood, text, count }) => (
          <li key={name} className="min-w-0 max-md:text-center">
            <span
              className={cn(
                "relative block size-13 overflow-hidden rounded-xl transition-colors duration-700 max-md:mx-auto md:size-15",
                mood === "asleep" ? "bg-spark-deep" : "bg-spark",
              )}
            >
              <CatFace
                agent={name}
                mood={mood}
                className="absolute inset-x-0 top-1.5 w-full"
              />
            </span>
            <p className="mt-3 flex items-baseline justify-between gap-2 text-[13px] font-medium max-md:justify-center md:text-[15px]">
              {title}
              {count > 0 && (
                <span className="text-[13px] font-normal text-whisper tabular-nums max-md:hidden">
                  {count}
                </span>
              )}
            </p>
            <p
              title={text}
              className={cn(
                "mt-0.5 line-clamp-2 min-h-[2.8em] text-[13px] leading-[1.4] text-pretty transition-colors duration-500 max-md:hidden",
                mood === "working" ? "text-words" : "text-whisper",
              )}
            >
              {text}
            </p>
          </li>
        ))}
      </ul>
      {busiest && (
        <p className="mt-4 truncate text-center text-sm text-whisper md:hidden">
          {busiest.title}: {busiest.text}
        </p>
      )}
    </div>
  );
}
