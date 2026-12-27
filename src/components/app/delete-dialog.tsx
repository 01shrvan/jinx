"use client";

import { usePathname, useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { AppDialog } from "@/components/common/app-dialog";
import { appButton } from "@/components/common/app-button";
import { WorkButton } from "@/components/common/work-button";
import type { IdeaItem } from "@/lib/idea-item";
import { deleteIdea } from "@/server/actions";

export function DeleteDialog({ ideas }: { ideas: IdeaItem[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const [id, setId] = useQueryState("delete");
  const [isPending, startTransition] = useTransition();
  const idea = ideas.find((item) => item.id === id);
  const [lastIdea, setLastIdea] = useState(idea);
  if (idea && idea !== lastIdea) setLastIdea(idea);

  const isGone = id !== null && idea === undefined;
  useEffect(() => {
    if (isGone) void setId(null);
  }, [isGone, setId]);

  function close() {
    if (!isPending) void setId(null);
  }

  function remove() {
    if (!idea) return;
    startTransition(async () => {
      try {
        if (pathname === `/check/${idea.checkId}`) router.push("/ideas");
        await deleteIdea(idea.id);
        toast.success("Deleted.");
      } catch {
        toast.error("That didn't delete. Please try again.");
      }
    });
  }

  return (
    <AppDialog
      open={idea !== undefined}
      onOpenChange={close}
      title="Delete this idea?"
      text="Its checks, pictures and public link go too. This can't be undone."
    >
      <p className="rounded-md bg-wash px-4 py-3 leading-snug font-medium">
        {lastIdea?.text}
      </p>
      <div className="mt-7 flex justify-end gap-3">
        <button
          type="button"
          onClick={close}
          disabled={isPending}
          className={appButton()}
        >
          Keep it
        </button>
        <WorkButton
          onClick={remove}
          isWorking={isPending}
          workingLabel="Deleting"
          className={appButton({ tone: "danger" })}
        >
          Delete
        </WorkButton>
      </div>
    </AppDialog>
  );
}
