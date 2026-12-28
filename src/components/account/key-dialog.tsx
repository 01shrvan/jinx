"use client";

import { appButton } from "@/components/common/app-button";
import { AppDialog } from "@/components/common/app-dialog";
import { Link } from "@/components/common/link";
import { useOpen } from "@/lib/use-open";
import type { SavedKey } from "@/server/ai-keys";
import { KeyForm } from "./key-form";

export function KeyDialog({
  signedIn = true,
  signInPath = "/sign-in",
  saved,
}: {
  signedIn?: boolean;
  signInPath?: string;
  saved?: SavedKey | null;
}) {
  const [isOpen, setIsOpen] = useOpen("key");
  const close = () => void setIsOpen(false);

  return (
    <AppDialog
      open={isOpen}
      onOpenChange={(open) => void setIsOpen(open)}
      title={signedIn ? "Use your own AI key" : "Make an account first"}
      text={
        signedIn
          ? "Your checks run on this key and nobody else's."
          : "Everyone brings their own AI key to Jinx, and it's saved to your account."
      }
    >
      {signedIn ? (
        <KeyForm saved={saved} onSaved={close} onCancel={close} />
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
