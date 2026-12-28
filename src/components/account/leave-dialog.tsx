"use client";

import { useState } from "react";
import { appButton } from "@/components/common/app-button";
import { AppDialog } from "@/components/common/app-dialog";
import { Expand } from "@/components/common/expand";
import { useVisit } from "@/components/common/page-cat";
import { WorkButton } from "@/components/common/work-button";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "@/lib/auth-errors";
import { useOpen } from "@/lib/use-open";
import { PasswordInput } from "./password-input";
import { APP_INPUT } from "./styles";

export function LeaveDialog({ hasPassword }: { hasPassword: boolean }) {
  const visit = useVisit();
  const [isOpen, setIsOpen] = useOpen("leave");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isLeaving, setIsLeaving] = useState(false);

  function toggle(open: boolean) {
    if (isLeaving) return;
    void setIsOpen(open);
    setPassword("");
    setError(null);
  }

  async function leave(event: React.FormEvent) {
    event.preventDefault();
    setIsLeaving(true);
    setError(null);
    const { error: failure } = await authClient.deleteUser(
      hasPassword ? { password } : {},
    );
    if (failure) {
      setError(describeAuthError(failure.code, failure.status));
      setIsLeaving(false);
      return;
    }
    visit("/", true);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => toggle(true)}
        className={appButton()}
      >
        Delete my account
      </button>
      <AppDialog
        open={isOpen}
        onOpenChange={toggle}
        title="Delete your account?"
        text="Your ideas, checks, pictures and public links go too. This can't be undone."
      >
        <form onSubmit={leave} className="text-sm">
          {hasPassword && (
            <div className="mb-5 grid gap-2">
              <label htmlFor="leave-password">
                Type your password to confirm
              </label>
              <PasswordInput
                id="leave-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                className={APP_INPUT}
              />
            </div>
          )}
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
              disabled={isLeaving}
              className={appButton()}
            >
              Keep it
            </button>
            <WorkButton
              type="submit"
              isWorking={isLeaving}
              workingLabel="Deleting"
              disabled={hasPassword && password === ""}
              className={appButton({ tone: "danger" })}
            >
              Delete everything
            </WorkButton>
          </div>
        </form>
      </AppDialog>
    </>
  );
}
