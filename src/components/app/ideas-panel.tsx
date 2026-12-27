"use client";

import { parseAsStringLiteral, useQueryState } from "nuqs";
import { appButton } from "@/components/common/app-button";
import { SittingCat } from "@/components/common/cat";
import { EyeIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { useVisit } from "@/components/common/page-cat";
import { Tabs } from "@/components/common/tabs";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { IdeaItem, NewRival } from "@/lib/idea-item";
import { cn } from "@/lib/utils";
import { markAlertsSeen } from "@/server/actions";
import { IdeaCat } from "./cat-tile";
import { IdeaMenu } from "./idea-menu";
import { IdeaPills } from "./idea-pills";

const VIEWS = ["all", "watching", "new"] as const;
type View = (typeof VIEWS)[number];

const EMPTY: Record<View, string> = {
  all: "Nothing here yet. Type an idea and it shows up.",
  watching: "Watch an idea and it is checked again every week.",
  new: "If someone launches an idea you're watching, they show up here.",
};

const FAN = [
  "-rotate-9 group-hover:-translate-x-2 group-hover:-rotate-14 group-data-[selected=true]:-translate-x-2",
  "translate-x-5 rotate-2 group-hover:-translate-y-1",
  "translate-x-10 rotate-12 group-hover:translate-x-13 group-hover:rotate-17 group-data-[selected=true]:translate-x-13",
];

function PictureFan({ rivals }: { rivals: IdeaItem["rivals"] }) {
  const pictures = rivals.flatMap((rival) => rival.picture ?? []).slice(0, 3);
  return (
    <span className="relative block h-11 w-28 shrink-0 max-sm:hidden">
      {pictures.map((picture, index) => (
        <img
          key={picture}
          src={`/api/screenshots/${picture}`}
          alt=""
          className={cn(
            "absolute top-0 left-1 h-11 w-16 rounded border-2 border-sheet bg-sheet object-cover object-top shadow-md transition-transform duration-400 ease-settle",
            FAN[index],
          )}
        />
      ))}
    </span>
  );
}

function IdeaRow({ idea, signedIn }: { idea: IdeaItem; signedIn: boolean }) {
  const visit = useVisit();
  return (
    <CommandItem
      value={`${idea.text} ${idea.id}`}
      onSelect={() => visit(`/check/${idea.checkId}`)}
      className="group gap-4 rounded-xl px-3 py-3"
    >
      <IdeaCat idea={idea} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-base font-medium">
          {idea.text}
        </span>
        <span className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5 text-[13px] text-whisper">
          {idea.date}
          {idea.watching && <EyeIcon aria-label="Watching" />}
          <IdeaPills idea={idea} />
        </span>
      </span>
      <PictureFan rivals={idea.rivals} />
      <span
        onClick={(event) => event.stopPropagation()}
        onKeyDown={(event) => event.stopPropagation()}
      >
        <IdeaMenu idea={idea} signedIn={signedIn} />
      </span>
    </CommandItem>
  );
}

function RivalRow({ rival }: { rival: NewRival }) {
  return (
    <CommandItem
      value={`${rival.name} ${rival.idea} ${rival.id}`}
      onSelect={() => window.open(rival.url, "_blank", "noopener,noreferrer")}
      className="block rounded-xl px-3 py-3"
    >
      <span className="block text-base font-medium">{rival.name}</span>
      {rival.quote && <q className="mt-1 block text-sm">{rival.quote}</q>}
      <span className="mt-1 block truncate text-[13px] text-whisper">
        For {rival.idea}
      </span>
    </CommandItem>
  );
}

export function IdeasPanel({
  ideas,
  rivals,
  allowance,
  signedIn,
}: {
  ideas: IdeaItem[];
  rivals: NewRival[];
  allowance: string;
  signedIn: boolean;
}) {
  const [view, setView] = useQueryState(
    "view",
    parseAsStringLiteral(VIEWS).withDefault("all"),
  );
  const watched = ideas.filter((idea) => idea.watching);
  const shown = view === "watching" ? watched : ideas;
  const isEmpty = (view === "new" ? rivals : shown).length === 0;

  return (
    <Command className="bg-transparent text-words">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 px-4 pt-1 pb-3">
        <div className="min-w-48 flex-1">
          <CommandInput autoFocus placeholder="Find an idea" />
        </div>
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
      </div>
      <CommandList className="max-h-[min(56dvh,460px)] px-2">
        {isEmpty ? (
          <div className="flex flex-col items-center px-4 pt-4 pb-6 text-center text-sm text-whisper">
            <SittingCat mood="asleep" className="mb-4 h-30 sticker" />
            {EMPTY[view]}
          </div>
        ) : (
          <CommandEmpty>Nothing matches that</CommandEmpty>
        )}
        {view === "new"
          ? rivals.map((rival) => <RivalRow key={rival.id} rival={rival} />)
          : shown.map((idea) => (
              <IdeaRow key={idea.id} idea={idea} signedIn={signedIn} />
            ))}
      </CommandList>
      <div className="flex min-h-9 flex-wrap items-center justify-between gap-3 px-5 pt-3 pb-6 text-[13px] text-whisper">
        <span className="tabular-nums">{allowance}</span>
        {view === "new" && rivals.length > 0 && (
          <form action={markAlertsSeen}>
            <button type="submit" className={appButton()}>
              Mark all as seen
            </button>
          </form>
        )}
        {!signedIn && (
          <span>
            Only on this browser.{" "}
            <Link
              href="/sign-in?next=/ideas"
              className="text-words underline underline-offset-4"
            >
              Sign in to keep them
            </Link>
          </span>
        )}
      </div>
    </Command>
  );
}
