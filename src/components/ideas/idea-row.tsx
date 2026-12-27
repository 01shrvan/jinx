"use client";

import { Bell, BellRing, RotateCw, Trash2 } from "lucide-react";
import Link from "next/link";
import { useTransition } from "react";
import { toast } from "sonner";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { CheckStatus } from "@/db/schema";
import { checkAgain, deleteIdea, setWatching } from "@/server/actions";
import { offsetButton } from "@/components/common/offset-button";

export type IdeaSummary = {
  id: string;
  text: string;
  watching: boolean;
  checkId: string;
  status: CheckStatus;
  date: string;
  same: number;
  part: number;
};

const ICON_BUTTON =
  "grid size-10 place-items-center border-2 border-transparent transition-colors hover:border-ink disabled:opacity-50";

function describe({ status, same, part }: IdeaSummary): string {
  if (status === "queued") return "Waiting to start";
  if (status === "running") return "Checking now";
  if (status === "failed") return "Didn't finish. Check it again.";
  if (same + part === 0) return "Found nobody doing this";
  return `${same} doing the same thing, ${part} doing part of it`;
}

export function IdeaRow({
  idea,
  signedIn,
}: {
  idea: IdeaSummary;
  signedIn: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  const isBusy = idea.status === "queued" || idea.status === "running";

  function runAgain() {
    startTransition(async () => {
      const result = await checkAgain(idea.id);
      if (result?.error) toast.error(result.error);
    });
  }

  function toggleWatching() {
    startTransition(async () => {
      const result = await setWatching(idea.id, !idea.watching);
      if (result.error) toast.error(result.error);
    });
  }

  return (
    <li className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-5">
      <Link
        href={`/check/${idea.checkId}`}
        className="group min-w-0 grow basis-80"
      >
        <span className="block font-poster text-xl leading-snug font-medium break-words group-hover:underline">
          {idea.text}
        </span>
        <span className="mt-1 block text-[15px] text-pencil">
          {describe(idea)}. {idea.date}
        </span>
      </Link>
      <div className="flex items-center gap-1">
        {signedIn && (
          <button
            type="button"
            onClick={toggleWatching}
            disabled={isPending}
            aria-pressed={idea.watching}
            className={offsetButton({
              size: "small",
              tone: idea.watching ? "green" : "light",
              className: "mr-2",
            })}
          >
            {idea.watching ? (
              <BellRing className="size-4" />
            ) : (
              <Bell className="size-4" />
            )}
            {idea.watching ? "Watching" : "Watch"}
          </button>
        )}
        <button
          type="button"
          onClick={runAgain}
          disabled={isPending || isBusy}
          aria-label="Check again"
          title="Check again"
          className={ICON_BUTTON}
        >
          <RotateCw className="size-4.5" />
        </button>
        <Dialog>
          <DialogTrigger
            aria-label="Delete idea"
            title="Delete idea"
            className={ICON_BUTTON}
          >
            <Trash2 className="size-4.5" />
          </DialogTrigger>
          <DialogContent className="rounded-none border-2 border-ink">
            <DialogHeader>
              <DialogTitle className="font-poster text-2xl font-medium">
                Delete this idea?
              </DialogTitle>
              <DialogDescription>
                Its checks, pictures and public link go too. This can&apos;t be
                undone.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-3">
              <DialogClose className={offsetButton()}>Keep it</DialogClose>
              <button
                type="button"
                disabled={isPending}
                onClick={() => startTransition(() => deleteIdea(idea.id))}
                className={offsetButton({ tone: "dark" })}
              >
                Delete
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </li>
  );
}
