"use client";

import type { CheckState } from "@/lib/check-state";
import { AgentList } from "./agent-list";
import {
  Complaints,
  LeftOvers,
  NeedsList,
  SiteWall,
  VerdictPanel,
} from "./results";
import { useCheck } from "./use-check";

function titleSize(text: string): string {
  if (text.length < 70) return "text-4xl md:text-6xl";
  if (text.length < 150) return "text-3xl md:text-5xl";
  return "text-2xl md:text-3xl";
}

function progressLine(state: CheckState): string {
  if (state.failed) return "Something broke while checking.";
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
  actions,
}: {
  checkId: string;
  idea: string;
  initial: CheckState;
  lastSeq: number;
  note?: string;
  actions?: React.ReactNode;
}) {
  const state = useCheck(checkId, initial, lastSeq);
  const isOver = state.verdict !== null || state.failed;
  const opening = state.sites.filter((site) => site.state === "opening");
  const opened = state.sites.filter((site) => site.state === "open");

  return (
    <main className="mx-auto w-full max-w-[1320px] px-5 pt-14 pb-28 md:px-10 md:pt-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1
            className={`max-w-[26ch] font-poster leading-[1.05] font-semibold tracking-[-0.03em] break-words ${titleSize(idea)}`}
          >
            {idea}
          </h1>
          <p className="mt-4 font-mono text-[15px] text-graphite">
            {note ?? progressLine(state)}
          </p>
        </div>
        {state.verdict && actions}
      </div>

      {state.verdict && <VerdictPanel state={state} />}

      <div className="mt-10 grid items-start gap-8 lg:grid-cols-[290px_minmax(0,1fr)]">
        <aside className="border-2 border-ink bg-smoke p-3 lg:sticky lg:top-22">
          <h2 className="px-2 pt-1 pb-2 text-sm">Cats on this</h2>
          <AgentList
            steps={state.steps}
            openedCount={opened.length}
            openingCount={opening.length}
            isOver={isOver}
          />
        </aside>

        <div className="grid min-w-0 gap-12">
          {state.needs.length > 0 && (
            <section>
              <h2 className="mb-4 font-poster text-2xl leading-none font-medium">
                What makes it your idea
              </h2>
              <NeedsList needs={state.needs} sites={state.sites} />
              {state.gap && (
                <p className="mt-4 text-[15px]">
                  <strong className="font-medium">
                    Nobody we opened says:
                  </strong>{" "}
                  {state.gap}. That could be your opening, or a sign that nobody
                  asks for it.
                </p>
              )}
            </section>
          )}
          <SiteWall state={state} />
          <Complaints complaints={state.complaints} />
          {isOver && <LeftOvers sites={state.sites} />}
        </div>
      </div>
    </main>
  );
}
