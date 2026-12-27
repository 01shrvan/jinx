"use client";

import { EyeIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { useVisit } from "@/components/common/page-cat";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import type { IdeaItem } from "@/lib/idea-item";
import { cn } from "@/lib/utils";
import { IdeaCat } from "./cat-tile";
import { IdeaMenu } from "./idea-menu";
import { IdeaPills } from "./idea-pills";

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

export function IdeasPanel({
  ideas,
  signedIn,
}: {
  ideas: IdeaItem[];
  signedIn: boolean;
}) {
  return (
    <Command className="bg-transparent text-words">
      <div className="px-4 pt-1 pb-3">
        <CommandInput autoFocus placeholder="Find an idea" />
      </div>
      <CommandList className="max-h-[min(56dvh,460px)] px-2">
        <CommandEmpty>Nothing matches that</CommandEmpty>
        {ideas.map((idea) => (
          <IdeaRow key={idea.id} idea={idea} signedIn={signedIn} />
        ))}
      </CommandList>
      <div className="px-5 pt-3 pb-6 text-[13px]">
        <Link href="/ideas" className="underline underline-offset-4">
          See them all on one page
        </Link>
      </div>
    </Command>
  );
}
