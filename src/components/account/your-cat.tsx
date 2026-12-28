"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/common/app-button";
import { AgainIcon } from "@/components/common/icons";
import { UserCat } from "@/components/common/user-cat";
import { WorkButton } from "@/components/common/work-button";
import { authClient } from "@/lib/auth-client";
import { newCatSeed } from "@/lib/cat-seed";

export function YourCat({ seed }: { seed: string }) {
  const router = useRouter();
  const [shown, setShown] = useState(seed);
  const [isWorking, setIsWorking] = useState(false);

  async function change() {
    const next = newCatSeed();
    setIsWorking(true);
    const { error } = await authClient.updateUser({ image: next });
    setIsWorking(false);
    if (error) {
      toast.error("Your cat didn't change. Please try again.");
      return;
    }
    setShown(next);
    router.refresh();
  }

  return (
    <div className="flex items-end gap-4">
      <UserCat
        key={shown}
        seed={shown}
        className="size-28 arrive rounded-2xl border-4 border-page"
      />
      <WorkButton
        onClick={change}
        isWorking={isWorking}
        icon={<AgainIcon />}
        className={appButton({ className: "mb-1" })}
      >
        Another cat
      </WorkButton>
    </div>
  );
}
