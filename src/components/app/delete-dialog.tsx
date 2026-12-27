"use client";

import { usePathname, useRouter } from "next/navigation";
import { useQueryState } from "nuqs";
import { useState, useTransition } from "react";
import { AppDialog } from "@/components/common/app-dialog";
import { appButton } from "@/components/common/app-button";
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

  function remove() {
    if (!idea) return;
    startTransition(async () => {
      if (pathname === `/check/${idea.checkId}`) router.push("/new?ideas=true");
      else await setId(null);
      await deleteIdea(idea.id);
    });
  }

  return (
    <AppDialog
      open={idea !== undefined}
      onOpenChange={() => setId(null)}
      title="Delete this idea?"
      text="Its checks, pictures and public link go too. This can't be undone."
    >
      <p className="rounded-md bg-wash px-4 py-3 leading-snug font-medium">
        {lastIdea?.text}
      </p>
      <div className="mt-7 flex justify-end gap-3">
        <button
          type="button"
          onClick={() => setId(null)}
          className={appButton()}
        >
          Keep it
        </button>
        <button
          type="button"
          onClick={remove}
          disabled={isPending}
          className={appButton({ tone: "danger" })}
        >
          Delete
        </button>
      </div>
    </AppDialog>
  );
}
