"use client";

import { useQueryState } from "nuqs";
import { useTransition } from "react";
import { toast } from "sonner";
import { AppMenuContent, AppMenuItem } from "@/components/common/app-menu";
import {
  AgainIcon,
  BinIcon,
  ClosedEyeIcon,
  EyeIcon,
  MoreIcon,
  YarnIcon,
} from "@/components/common/icons";
import { useVisit } from "@/components/common/page-cat";
import {
  DropdownMenu,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { IdeaItem } from "@/lib/idea-item";
import { checkAgain, setWatching } from "@/server/actions";

export function IdeaMenu({
  idea,
  signedIn,
}: {
  idea: IdeaItem;
  signedIn: boolean;
}) {
  const visit = useVisit();
  const [, setDeleting] = useQueryState("delete");
  const [isPending, startTransition] = useTransition();
  const isBusy = idea.status === "queued" || idea.status === "running";

  function toggleWatching() {
    if (!signedIn) {
      visit("/sign-in?next=/ideas");
      return;
    }
    startTransition(async () => {
      const result = await setWatching(idea.id, !idea.watching);
      if (result.error) toast.error(result.error);
      else
        toast.success(
          idea.watching
            ? "Stopped watching."
            : "We'll check it again every week.",
        );
    });
  }

  function runAgain() {
    startTransition(async () => {
      const result = await checkAgain(idea.id);
      if (result.error) toast.error(result.error);
      if (result.path) visit(result.path);
    });
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        aria-label={`Options for ${idea.text}`}
        aria-busy={isPending}
        className="relative grid size-9 shrink-0 place-items-center rounded-md text-whisper transition-colors hover:bg-wash hover:text-words data-[state=open]:bg-wash"
      >
        {isPending ? <YarnIcon /> : <MoreIcon />}
      </DropdownMenuTrigger>
      <AppMenuContent align="end">
        <AppMenuItem onSelect={toggleWatching} disabled={isPending}>
          {idea.watching ? <ClosedEyeIcon /> : <EyeIcon />}
          {idea.watching ? "Stop watching" : "Watch for new rivals"}
        </AppMenuItem>
        <AppMenuItem onSelect={runAgain} disabled={isPending || isBusy}>
          <AgainIcon /> Check again
        </AppMenuItem>
        <AppMenuItem onSelect={() => setDeleting(idea.id)}>
          <BinIcon /> Delete
        </AppMenuItem>
      </AppMenuContent>
    </DropdownMenu>
  );
}
