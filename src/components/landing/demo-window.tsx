"use client";

import { AgentList } from "@/components/check/agent-list";
import { SiteWall } from "@/components/check/results";
import { CatMark } from "@/components/common/cat";
import { RECORDED_EVENTS, RECORDED_IDEA, RECORDED_IMAGES } from "./recording";
import { useReplay } from "./use-replay";

export function DemoWindow() {
  const state = useReplay(RECORDED_EVENTS);
  const opened = state.sites.filter((site) => site.state === "open").length;
  const opening = state.sites.filter((site) => site.state === "opening").length;

  return (
    <div
      inert
      aria-label="A recorded check"
      className="flex h-[620px] overflow-hidden border-2 border-b-0 border-ink bg-sheet text-ink"
    >
      <aside className="w-[250px] shrink-0 [zoom:0.92] bg-smoke p-3 max-md:hidden">
        <div className="mb-3 flex items-center gap-2 px-2 pt-1">
          <CatMark className="size-5" />
          <span className="text-sm">Cats on this</span>
        </div>
        <AgentList
          steps={state.steps}
          openedCount={opened}
          openingCount={opening}
          isOver={state.verdict !== null}
        />
      </aside>
      <div className="min-w-0 flex-1 overflow-hidden p-5 md:p-7">
        <p className="font-poster text-xl leading-tight font-medium md:text-[28px]">
          {RECORDED_IDEA}
        </p>
        <p className="mt-2 mb-5 min-h-5 text-sm text-pencil">
          {state.verdict ??
            `Opened ${opened} ${opened === 1 ? "site" : "sites"} so far`}
        </p>
        <div className="[zoom:0.72]">
          <SiteWall state={state} imageBase={RECORDED_IMAGES} />
        </div>
      </div>
    </div>
  );
}
