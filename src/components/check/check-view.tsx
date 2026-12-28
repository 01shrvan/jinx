"use client";

import { parseAsInteger, parseAsStringLiteral, useQueryState } from "nuqs";
import { useRef } from "react";
import { appButton } from "@/components/common/app-button";
import { Link } from "@/components/common/link";
import { Tabs } from "@/components/common/tabs";
import { Backdrop } from "@/components/theme/backdrop";
import { rankSites } from "@/engine/rank";
import type { CheckSite, CheckState } from "@/lib/check-state";
import { cn } from "@/lib/utils";
import { CatStrip } from "./cat-strip";
import { Hand } from "./hand";
import { NeedPaws } from "./need-paws";
import { Complaints, LeftOvers } from "./results";
import { Rival } from "./rival";
import { useCheck } from "./use-check";

const SHOW = ["all", "same", "part"] as const;

function listCards(sites: CheckSite[]): CheckSite[] {
  return rankSites(
    sites.filter(
      (site) =>
        site.match !== "other" &&
        (site.state === "open" || site.state === "opening"),
    ),
  );
}

function describeProgress(state: CheckState, same: number, part: number) {
  if (state.failed) {
    return state.problem ?? "Something broke while checking. Try it again.";
  }
  if (state.verdict) {
    const time = `Checked in ${state.seconds} seconds.`;
    if (state.needs.length === 0) return time;
    return `${same} doing the same thing, ${part} doing part of it. ${time}`;
  }
  if (state.steps.length === 0) return "Waiting for a free cat.";
  return "Each card turns over when its site opens. It takes three to four minutes.";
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
  const [place, setPlace] = useQueryState(
    "rival",
    parseAsInteger.withDefault(1),
  );
  const rivalRef = useRef<HTMLDivElement>(null);

  const isOver = state.verdict !== null || state.failed;
  const isOnlyAnswer = state.verdict !== null && state.needs.length === 0;
  const cards = listCards(state.sites);
  const subject = cards.find((site) => site.role === "subject");
  const rivals = cards.filter((site) => site.match);
  const same = rivals.filter((site) => site.match === "same").length;
  const part = rivals.length - same;
  const everyone = subject ? [subject, ...rivals] : rivals;

  const isFiltered = isOver && show !== "all";
  const shown = isOver
    ? everyone.filter((site) => !isFiltered || site.match === show)
    : cards;
  const index = Math.min(Math.max(place, 1), Math.max(shown.length, 1)) - 1;
  const picked = isOver ? shown[index] : undefined;

  function pick(next: number) {
    void setPlace(next + 1);
  }

  function pickAndShow(next: number) {
    pick(next);
    rivalRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  return (
    <main
      className={cn(
        "flex min-h-dvh flex-col",
        (!isOver || isOnlyAnswer) && "md:h-dvh",
      )}
    >
      <header
        className={cn(
          "sticky top-0 flex min-h-100 justify-center overflow-hidden px-5 pt-28 text-center",
          isOver && !isOnlyAnswer ? "h-[66dvh]" : "flex-1",
        )}
      >
        <Backdrop />
        <div className="absolute inset-x-0 top-0 h-4/5 bg-linear-to-b from-room via-room/65 to-transparent" />
        <div key={String(isOver)} className="relative arrive">
          {state.verdict && (
            <p className="mb-3 text-[15px] md:text-base">{idea}</p>
          )}
          <h1 className="mx-auto max-w-[30ch] text-[26px] leading-[1.12] font-medium tracking-tight text-balance break-words md:text-[40px]">
            {state.verdict ?? idea}
          </h1>
          <p aria-live="polite" className="mt-4 text-[15px]">
            {describeProgress(state, same, part)}
          </p>
          {isOnlyAnswer && (
            <Link
              href={`/new?idea=${encodeURIComponent(idea)}`}
              className={appButton({ tone: "spark", className: "mt-7" })}
            >
              Change it and try again
            </Link>
          )}
        </div>
      </header>

      <div
        className={cn(
          isOnlyAnswer && "hidden",
          "relative bg-page transition-colors duration-500",
          isOver ? "pb-24" : "pb-9",
        )}
      >
        <div className="relative mx-auto -mt-8 max-w-300 md:px-8">
          <Hand
            sites={shown}
            isLooking={!isOver}
            picked={picked}
            onPick={pickAndShow}
          />
        </div>
        {!isOver && (
          <div className="mx-auto max-w-290 px-5 pt-8 md:px-8">
            <CatStrip state={state} />
          </div>
        )}
        {isOver && (
          <div className="pointer-events-none sticky top-0 z-30 h-22 bg-linear-to-b from-page from-65% to-transparent" />
        )}
        <div
          className={cn(
            "mx-auto grid max-w-290 gap-14 px-5 md:gap-20 md:px-8",
            !isOver && "hidden",
          )}
        >
          {isOver && everyone.length > 0 && (
            <div>
              <div className="flex min-h-9 flex-wrap items-center justify-between gap-3">
                <Tabs
                  label="Filter sites"
                  current={show}
                  onChange={(next) => {
                    void setShow(next);
                    void setPlace(1);
                  }}
                  tabs={[
                    { value: "all", label: "All", count: everyone.length },
                    { value: "same", label: "Same thing", count: same },
                    { value: "part", label: "Part of it", count: part },
                  ]}
                />
                <div className="flex gap-2">{actions}</div>
              </div>
              <div ref={rivalRef} className="scroll-mt-24 scroll-mb-8 pt-8">
                {picked && (
                  <Rival
                    site={picked}
                    needs={state.needs}
                    index={index}
                    total={shown.length}
                    onPick={pick}
                  />
                )}
              </div>
            </div>
          )}
          {isOver && state.needs.length > 0 && (
            <section>
              <h2 className="text-2xl font-medium tracking-tight md:text-[32px]">
                {subject
                  ? `What ${subject.name} does`
                  : "What makes it your idea"}
              </h2>
              <p className="mt-2 mb-6 text-[15px] text-whisper">
                Each green paw is a rival whose own page says so. Pick one to
                read the line.
              </p>
              <NeedPaws
                needs={state.needs}
                sites={shown}
                picked={picked}
                onPick={pickAndShow}
              />
              {state.gap && (
                <p className="mt-6 max-w-[62ch] text-lg leading-relaxed">
                  Nobody we opened says {state.gap}. That could be your opening,
                  or a sign that nobody asks for it.
                </p>
              )}
            </section>
          )}
          <Complaints complaints={state.complaints} />
          {isOver && state.needs.length > 0 && (
            <section>
              <h2 className="mb-6 text-2xl font-medium tracking-tight md:text-[32px]">
                The cats who looked
              </h2>
              <CatStrip state={state} />
            </section>
          )}
          {isOver && (
            <div className="grid gap-5">
              <LeftOvers sites={state.sites} />
              {note && <p className="text-sm text-whisper">{note}</p>}
              {footer}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
