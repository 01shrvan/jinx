"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/common/app-button";
import { WorkButton } from "@/components/common/work-button";
import { AI_SERVICES, findModel } from "@/lib/ai-services";
import { useOpen } from "@/lib/use-open";
import type { SavedKey } from "@/server/ai-keys";
import { removeAiKey } from "@/server/key-actions";
import { KeyDialog } from "./key-dialog";

export function YourKey({ saved }: { saved: SavedKey | null }) {
  const router = useRouter();
  const [, setIsOpen] = useOpen("key");
  const [isRemoving, setIsRemoving] = useState(false);

  async function remove() {
    setIsRemoving(true);
    const { error } = await removeAiKey().catch(() => ({
      error: "That didn't work. Please try again.",
    }));
    setIsRemoving(false);
    if (error) {
      toast.error(error);
      return;
    }
    toast.success("Key removed.");
    router.refresh();
  }

  return (
    <div>
      <p className="text-[15px]">
        {saved
          ? `${AI_SERVICES[saved.service].name} key ending in ${saved.ending}, using ${findModel(saved.service, saved.model).name}`
          : "You haven't added one."}
      </p>
      <div className="mt-5 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => void setIsOpen(true)}
          className={appButton({ tone: saved ? "plain" : "spark" })}
        >
          {saved ? "Change key or model" : "Add a key"}
        </button>
        {saved && (
          <WorkButton
            onClick={remove}
            isWorking={isRemoving}
            workingLabel="Removing"
            className={appButton()}
          >
            Remove key
          </WorkButton>
        )}
      </div>
      <KeyDialog saved={saved} />
    </div>
  );
}
