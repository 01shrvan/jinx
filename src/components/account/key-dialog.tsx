"use client";

import { appButton } from "@/components/common/app-button";
import { AppDialog } from "@/components/common/app-dialog";
import { Link } from "@/components/common/link";
import type { AiService } from "@/lib/ai-services";
import { useOpen } from "@/lib/use-open";
import { KeyForm } from "./key-form";

export function KeyDialog({
  signedIn = true,
  signInPath = "/sign-in",
  current,
}: {
  signedIn?: boolean;
  signInPath?: string;
  current?: AiService;
}) {
  const [isOpen, setIsOpen] = useOpen("key");
  const close = () => void setIsOpen(false);

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => void setIsOpen(open)}
      title={signedIn ? "Use your own AI key" : "Ask for a spot"}
      text={
        signedIn
          ? "Your checks run on this key and nobody else's."
          : "Jinx is open to a few testers for now, and each one brings their own AI key. Make an account to ask for a spot."
      }
    >
      {signedIn ? (
        <KeyForm current={current} onSaved={close} onCancel={close} />
      ) : (
        <div className="flex justify-end gap-3">
          <button type="button" onClick={close} className={appButton()}>
            Not now
          </button>
          <Link href={signInPath} className={appButton({ tone: "spark" })}>
            Make an account
          </Link>
        </div>
      )}
    </AppDialog>
  );
}
