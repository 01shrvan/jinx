import { AgentPortrait } from "@/components/common/cat";
import type { AgentName } from "@/engine/check";
import { AGENTS } from "@/lib/agents";
import { RECORDED_CHECK } from "./recording";

const { steps, sites } = RECORDED_CHECK;

function countSteps(agent: AgentName, start: string): number {
  return steps.filter(
    (step) => step.agent === agent && step.id.startsWith(start),
  ).length;
}

function lastText(agent: AgentName, id: string): string {
  return (
    steps.find((step) => step.agent === agent && step.id === id)?.text ?? ""
  );
}

const opened = sites.filter((site) => site.state === "open").length;
const quotes = sites.reduce((sum, site) => sum + site.proofs.length, 0);

const WORK: Record<AgentName, string> = {
  scout: `Ran ${countSteps("scout", "web-") + countSteps("scout", "near-")} searches`,
  digger: lastText("digger", "posts"),
  opener: `Opened ${opened} of ${sites.length} sites`,
  judge: `Found ${quotes} matching lines`,
  listener: lastText("listener", "listen"),
};

export function CatsRow() {
  return (
    <ul className="mt-14 grid reveal gap-4 sm:grid-cols-2 lg:grid-cols-5 lg:gap-0">
      {AGENTS.map((agent) => (
        <li
          key={agent.name}
          className="group flex flex-col border-2 border-ink bg-sheet lg:not-last:border-r-0"
        >
          <div className="relative h-44 overflow-hidden border-b-2 border-ink">
            <AgentPortrait
              agent={agent.name}
              mood="waiting"
              className="size-full rounded-none border-0 [&_svg]:top-4 [&_svg]:mx-auto [&_svg]:w-40 [&_svg]:transition-transform [&_svg]:duration-300 [&_svg]:ease-settle group-hover:[&_svg]:-translate-y-2"
            />
          </div>
          <div className="flex flex-1 flex-col p-5">
            <h3 className="font-poster text-xl font-medium">{agent.title}</h3>
            <p className="mt-1 text-[15px] leading-snug text-graphite">
              {agent.job}
            </p>
            <p className="mt-auto pt-6 font-mono text-[13px] leading-snug">
              {WORK[agent.name]}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}
