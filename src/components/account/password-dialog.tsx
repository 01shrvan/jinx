"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { appButton } from "@/components/common/app-button";
import { AppDialog } from "@/components/common/app-dialog";
import { Expand } from "@/components/common/expand";
import { WorkButton } from "@/components/common/work-button";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "@/lib/auth-errors";
import { isStrongPassword } from "@/lib/password";
import { useOpen } from "@/lib/use-open";
import { PasswordInput } from "./password-input";
import { PasswordRules } from "./password-rules";
import { APP_INPUT } from "./styles";

export function PasswordDialog() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useOpen("password");
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  function toggle(open: boolean) {
    if (isSaving) return;
    void setIsOpen(open);
    setCurrent("");
    setNext("");
    setError(null);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    if (!isStrongPassword(next)) {
      setError(describeAuthError("PASSWORD_TOO_WEAK", 400));
      return;
    }
    setIsSaving(true);
    setError(null);
    const { error: failure } = await authClient.changePassword({
      currentPassword: current,
      newPassword: next,
      revokeOtherSessions: true,
    });
    setIsSaving(false);
    if (failure) {
      setError(describeAuthError(failure.code, failure.status));
      return;
    }
    toggle(false);
    toast.success("Password changed.");
    router.refresh();
  }

  return (
    <>
      <button
        type="button"
        onClick={() => toggle(true)}
        className={appButton()}
      >
        Change password
      </button>
      <AppDialog
        open={isOpen}
        onOpenChange={toggle}
        title="Change your password"
        text="You stay signed in here. Every other device is signed out."
      >
        <form onSubmit={save} className="grid gap-5 text-sm">
          <div className="grid gap-2">
            <label htmlFor="current-password">Current password</label>
            <PasswordInput
              id="current-password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              autoComplete="current-password"
              className={APP_INPUT}
            />
          </div>
          <div>
            <label htmlFor="new-password" className="mb-2 block">
              New password
            </label>
            <PasswordInput
              id="new-password"
              value={next}
              onChange={(event) => setNext(event.target.value)}
              autoComplete="new-password"
              className={APP_INPUT}
            />
            <PasswordRules password={next} place="app" />
          </div>
          <div>
            <Expand open={error !== null}>
              <p
                role="alert"
                className="mb-5 rounded-md bg-wash px-3.5 py-3 leading-snug"
              >
                {error}
              </p>
            </Expand>
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => toggle(false)}
                disabled={isSaving}
                className={appButton()}
              >
                Keep the old one
              </button>
              <WorkButton
                type="submit"
                isWorking={isSaving}
                workingLabel="Changing"
                className={appButton({ tone: "spark" })}
              >
                Change it
              </WorkButton>
            </div>
          </div>
        </form>
      </AppDialog>
    </>
  );
}
