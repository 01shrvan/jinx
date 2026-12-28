"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/common/app-button";
import { CatFlapIcon } from "@/components/common/icons";
import { WorkButton } from "@/components/common/work-button";
import { authClient } from "@/lib/auth-client";
import { useSignOut } from "@/lib/use-sign-out";
import type { AccountDetails } from "@/server/account-details";

export function Devices({ devices }: { devices: AccountDetails["devices"] }) {
  const router = useRouter();
  const { signOut, isLeaving } = useSignOut();
  const [isWorking, setIsWorking] = useState(false);

  async function signOutOthers() {
    setIsWorking(true);
    const { error } = await authClient.revokeOtherSessions();
    setIsWorking(false);
    if (error) {
      toast.error("That didn't work. Please try again.");
      return;
    }
    toast.success("Signed out everywhere else.");
    router.refresh();
  }

  return (
    <div>
      <ul className="max-h-72 max-w-120 divide-y divide-line overflow-y-auto">
        {devices.map((device) => (
          <li
            key={device.id}
            className="flex flex-wrap items-baseline justify-between gap-x-4 py-3 text-[15px] first:pt-0"
          >
            {device.name}
            <span className="text-[13px] text-whisper">
              {device.isThisOne ? "This one" : `Since ${device.since}`}
            </span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2">
        <WorkButton
          onClick={signOut}
          isWorking={isLeaving}
          workingLabel="Signing out"
          icon={<CatFlapIcon />}
          className={appButton()}
        >
          Sign out
        </WorkButton>
        {devices.length > 1 && (
          <WorkButton
            onClick={signOutOthers}
            isWorking={isWorking}
            workingLabel="Signing them out"
            className={appButton()}
          >
            Sign out everywhere else
          </WorkButton>
        )}
      </div>
    </div>
  );
}
