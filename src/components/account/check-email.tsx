"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { WorkButton } from "@/components/common/work-button";
import { authClient } from "@/lib/auth-client";
import { useOpen } from "@/lib/use-open";
import { useSignOut } from "@/lib/use-sign-out";

const BUTTON =
  "flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-eye text-sm font-medium text-ink transition smooth hover:bg-eye/85 active:scale-[0.98] disabled:opacity-60";

export function CheckEmail({
  email,
  callbackURL,
  localLink,
}: {
  email: string;
  callbackURL: string;
  localLink: string | null;
}) {
  const router = useRouter();
  const { signOut, isLeaving } = useSignOut("/sign-in?new=true");
  const [wasSent, setWasSent] = useOpen("sent");
  const [isPending, setIsPending] = useState(false);
  const [note, setNote] = useState("");
  const hasStarted = useRef(wasSent);

  const send = useCallback(async () => {
    setIsPending(true);
    const { error } = await authClient.sendVerificationEmail({
      email,
      callbackURL,
    });
    setIsPending(false);
    if (error?.status === 429) {
      setNote("Wait a minute before the next one.");
    } else if (error) {
      setNote("That didn't send. Please try again.");
    } else {
      await setWasSent(true);
      router.refresh();
    }
    return !error;
  }, [email, callbackURL, router, setWasSent]);

  useEffect(() => {
    if (hasStarted.current) return;
    hasStarted.current = true;
    void send();
  }, [send]);

  useEffect(() => {
    const look = () => router.refresh();
    addEventListener("focus", look);
    return () => removeEventListener("focus", look);
  }, [router]);

  async function sendAgain() {
    if (await send()) setNote("Sent. Only the newest link is worth opening.");
  }

  return (
    <div className="arrive text-center">
      <h1 className="font-poster text-[28px] leading-tight font-medium">
        {wasSent ? "Check your email" : "Confirm your email"}
      </h1>
      <p className="mt-4 mb-8 text-[15px] leading-relaxed text-balance text-sheet/70">
        {wasSent ? "We sent a link to " : "We're sending a link to "}
        <span className="break-words text-sheet">{email}</span>. Open it to
        confirm this is you. Everything stays locked until then.
      </p>
      {wasSent && localLink && (
        <div className="mb-3 arrive">
          <a href={localLink} className={BUTTON}>
            Open the link
          </a>
          <p className="mt-3 text-sm text-sheet/55">
            This button only shows on your own computer, because no email
            service is connected yet.
          </p>
        </div>
      )}
      <WorkButton
        onClick={sendAgain}
        isWorking={isPending}
        workingLabel="Sending"
        className={
          localLink
            ? "mx-auto flex h-9 items-center gap-2 text-[15px] font-medium text-sheet hover:underline"
            : BUTTON
        }
      >
        Send it again
      </WorkButton>
      <p role="status" className="mt-2 min-h-6 text-sm text-sheet/70">
        {note}
      </p>
      <p className="mt-4 text-[15px] text-sheet/55">
        Wrong address?{" "}
        <WorkButton
          onClick={signOut}
          isWorking={isLeaving}
          workingLabel="One moment"
          className="inline-flex items-center gap-2 font-medium text-sheet hover:underline"
        >
          Use another email
        </WorkButton>
      </p>
    </div>
  );
}
