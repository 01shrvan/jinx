"use client";

import { useRouter } from "next/navigation";
import { parseAsStringLiteral, useQueryState } from "nuqs";
import { useEffect } from "react";
import { appButton } from "@/components/common/app-button";
import { SittingCat } from "@/components/common/cat";
import { LensIcon, PlusIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { Tabs } from "@/components/common/tabs";
import { Backdrop } from "@/components/theme/backdrop";
import type { IdeaItem, NewRival } from "@/lib/idea-item";
import { HOME } from "@/lib/next-path";
import { useCatPanel } from "@/lib/use-cat-panel";
import { IdeaCard } from "./idea-card";
import { NewRivals } from "./new-rivals";

const VIEWS = ["all", "watching", "new"] as const;
type View = (typeof VIEWS)[number];

const EMPTY: Record<View, string> = {
  all: "Nothing here yet. Type an idea and it shows up.",
  watching: "Watch an idea and it is checked again every week.",
  new: "If someone launches an idea you're watching, they show up here.",
};

const REFRESH_EVERY = 5_000;

function describeCount(all: number, watched: number): string {
  if (all === 0) return "Every idea you check is kept here.";
  const ideas = all === 1 ? "1 idea" : `${all} ideas`;
  return watched > 0 ? `${ideas}, ${watched} being watched` : ideas;
}

function Empty({ view }: { view: View }) {
  return (
    <div className="flex flex-col items-center py-14 text-center">
      <SittingCat mood="asleep" className="mb-6 h-36 sticker" />
      <p className="mb-6 max-w-[34ch] text-lg leading-snug">{EMPTY[view]}</p>
      {view === "all" && (
        <Link href={HOME} className={appButton({ tone: "spark" })}>
          <PlusIcon /> New check
        </Link>
      )}
    </div>
  );
}

export function AllIdeas({
  ideas,
  rivals,
  signedIn,
}: {
  ideas: IdeaItem[];
  rivals: NewRival[];
  signedIn: boolean;
}) {
  const router = useRouter();
  const { setPanel } = useCatPanel();
  const [view, setView] = useQueryState(
    "view",
    parseAsStringLiteral(VIEWS).withDefault("all"),
  );
  const watched = ideas.filter((idea) => idea.watching);
  const shown = view === "watching" ? watched : ideas;
  const isEmpty = (view === "new" ? rivals : shown).length === 0;
  const isChecking = ideas.some(
    ({ status }) => status === "queued" || status === "running",
  );

  useEffect(() => {
    if (!isChecking) return;
    const timer = setInterval(() => router.refresh(), REFRESH_EVERY);
    return () => clearInterval(timer);
  }, [isChecking, router]);

  return (
    <main className="flex min-h-dvh flex-col">
      <header className="sticky top-0 flex h-76 shrink-0 justify-center overflow-hidden px-5 pt-30 text-center">
        <Backdrop />
        <div className="absolute inset-x-0 top-0 h-4/5 bg-linear-to-b from-room via-room/65 to-transparent" />
        <div className="relative arrive">
          <h1 className="text-[34px] leading-tight font-medium tracking-tight md:text-[48px]">
            My ideas
          </h1>
          <p className="mt-2 text-[15px]">
            {describeCount(ideas.length, watched.length)}
          </p>
        </div>
      </header>

      <div className="relative flex-1 bg-page pb-20">
        <div className="mx-auto max-w-290 px-5 pt-7 md:px-8">
          <div className="mb-6 flex min-h-9 flex-wrap items-center justify-between gap-3">
            <Tabs
              label="Filter ideas"
              current={view}
              onChange={setView}
              tabs={[
                { value: "all", label: "All", count: ideas.length },
                { value: "watching", label: "Watching", count: watched.length },
                { value: "new", label: "New rivals", count: rivals.length },
              ]}
            />
            {ideas.length > 1 && (
              <button
                type="button"
                onClick={() => setPanel("ideas")}
                className={appButton()}
              >
                <LensIcon /> Find one
              </button>
            )}
          </div>
          <div key={view} className="arrive">
            {isEmpty && <Empty view={view} />}
            {!isEmpty && view === "new" && <NewRivals rivals={rivals} />}
            {!isEmpty && view !== "new" && (
              <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4">
                {shown.map((idea) => (
                  <IdeaCard key={idea.id} idea={idea} signedIn={signedIn} />
                ))}
              </ul>
            )}
          </div>
          {!signedIn && ideas.length > 0 && (
            <p className="mt-10 text-sm text-whisper">
              These are only on this browser.{" "}
              <Link
                href="/sign-in?next=/ideas"
                className="text-words underline underline-offset-4"
              >
                Sign in to keep them
              </Link>
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
