"use client";

import { parseAsStringLiteral, useQueryState } from "nuqs";
import { LyingCat } from "@/components/common/cat";
import { Tabs } from "@/components/common/tabs";
import { Backdrop } from "@/components/theme/backdrop";
import type { CheckState } from "@/lib/check-state";
import { CatStrip } from "./cat-strip";
import {
  Complaints,
  LeftOvers,
  NeedsList,
  SiteWall,
  VerdictPanel,
} from "./results";
import { useCheck } from "./use-check";

const SHOW = ["all", "same", "part"] as const;

function progressLine(state: CheckState): string {
  if (state.failed) return "Something broke while checking. Try it again.";
  if (state.verdict) return "Every quote below is on the page it links to.";
  if (state.steps.length === 0) return "Waiting for a free cat.";
  return "Checking now. This takes about a minute and a half.";
}

export function CheckView({
  checkId,
  idea,
  initial,
  lastSeq,
  note,
  footer,
  actions,
}: {
  checkId: string;
  idea: string;
  initial: CheckState;
  lastSeq: number;
  note?: string;
  footer?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  const state = useCheck(checkId, initial, lastSeq);
  const [show, setShow] = useQueryState(
    "show",
    parseAsStringLiteral(SHOW).withDefault("all"),
  );
  const isOver = state.verdict !== null || state.failed;
  const same = state.sites.filter((site) => site.match === "same").length;
  const part = state.sites.filter((site) => site.match === "part").length;

  return (
    <main className="min-h-dvh">
      <div className="relative h-[42dvh] min-h-75 overflow-hidden">
        <Backdrop />
      </div>
      <div className="relative min-h-[58dvh] border-t border-line bg-page transition-colors duration-500">
        <LyingCat className="absolute right-[max(24px,calc(50vw-560px))] bottom-[calc(100%-42px)] h-26 max-md:bottom-[calc(100%-29px)] max-md:h-18" />
        <div className="mx-auto w-full max-w-290 arrive px-5 pt-12 pb-20 md:px-8">
          <div className="flex flex-wrap items-start justify-between gap-x-10 gap-y-5">
            <div className="min-w-0">
              <h1 className="max-w-[26ch] text-[28px] leading-[1.12] font-medium tracking-tight text-balance break-words md:text-[44px]">
                {idea}
              </h1>
              <p className="mt-3 text-[15px] text-whisper">
                {note ?? progressLine(state)}
              </p>
            </div>
            {isOver && (
              <div className="flex arrive gap-2 md:pt-3">{actions}</div>
            )}
          </div>

          {state.verdict && (
            <VerdictPanel state={state} isNew={initial.verdict === null} />
          )}
          <section className="mt-6">
            <h2 className="sr-only">Cats on this</h2>
            <CatStrip state={state} />
          </section>

          <div className="mt-12 grid gap-12">
            {state.needs.length > 0 && (
              <section>
                <h2 className="mb-4 text-xl font-medium tracking-tight">
                  What makes it your idea
                </h2>
                <NeedsList needs={state.needs} sites={state.sites} />
                {state.gap && (
                  <p className="mt-4 max-w-[72ch] text-[15px] leading-relaxed">
                    <strong className="font-medium">
                      Nobody we opened says:
                    </strong>{" "}
                    {state.gap}. That could be your opening, or a sign that
                    nobody asks for it.
                  </p>
                )}
              </section>
            )}
            {state.sites.length > 0 && (
              <section>
                <div className="mb-4 flex min-h-8 flex-wrap items-center justify-between gap-3">
                  <h2 className="text-xl font-medium tracking-tight">
                    {isOver ? "Who already built it" : "Opening their sites"}
                  </h2>
                  {isOver && same + part > 0 && (
                    <Tabs
                      label="Filter sites"
                      current={show}
                      onChange={setShow}
                      tabs={[
                        { value: "all", label: "All", count: same + part },
                        { value: "same", label: "Same thing", count: same },
                        { value: "part", label: "Part of it", count: part },
                      ]}
                    />
                  )}
                </div>
                <SiteWall state={state} only={isOver ? show : "all"} />
              </section>
            )}
            <Complaints complaints={state.complaints} />
            {isOver && <LeftOvers sites={state.sites} />}
            {footer}
          </div>
        </div>
      </div>
    </main>
  );
}
