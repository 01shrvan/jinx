"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { appButton } from "@/components/common/app-button";
import { WorkButton } from "@/components/common/work-button";

export function WaitStep({ email }: { email: string }) {
  const router = useRouter();
  const [isLooking, startLooking] = useTransition();

  return (
    <div className="w-full max-w-110 rounded-lg border border-line bg-box p-5 text-sm leading-relaxed shadow-xl md:p-6">
      <p>
        Jinx is open to a few testers for now. If you asked for a spot, you'll
        get in soon.
      </p>
      <p className="mt-3 break-words text-whisper">
        You signed up as <span className="text-words">{email}</span>
      </p>
      <WorkButton
        onClick={() => startLooking(() => router.refresh())}
        isWorking={isLooking}
        workingLabel="Looking"
        className={appButton({ className: "mt-5" })}
      >
        Am I in yet?
      </WorkButton>
    </div>
  );
}
