"use client";

import { CatMark } from "@/components/common/cat";
import { RECORDED_EVENTS, RECORDED_IDEA } from "./recording";
import { useReplay } from "./use-replay";
import { WindowCats } from "./window-cats";
import { WindowSites } from "./window-sites";

export function DemoWindow() {
  const state = useReplay(RECORDED_EVENTS);
  const opened = state.sites.filter((site) => site.state === "open").length;

  return (
    <div
      inert
      aria-label="A recorded check"
      className="flex h-[620px] overflow-hidden rounded-t-2xl border-2 border-b-0 border-ink text-sheet night"
    >
      <aside className="w-[250px] shrink-0 [zoom:0.92] bg-ink p-3 max-md:hidden">
        <div className="mb-3 flex items-center gap-2 px-2 pt-1">
          <CatMark className="size-5" />
          <span className="text-sm">Cats on this</span>
        </div>
        <WindowCats state={state} />
      </aside>
      <div className="min-w-0 flex-1 overflow-hidden p-5 md:p-7">
        <p className="font-poster text-xl leading-tight font-medium md:text-[28px]">
          {RECORDED_IDEA}
        </p>
        <p className="mt-2 mb-5 min-h-5 text-sm text-sheet/55">
          {state.verdict ??
            `Opened ${opened} ${opened === 1 ? "site" : "sites"} so far`}
        </p>
        <div className="[zoom:0.72]">
          <WindowSites sites={state.sites} />
        </div>
      </div>
    </div>
  );
}
