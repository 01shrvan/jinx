"use client";

import { useState } from "react";
import { YarnIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "@/lib/auth-errors";
import { isStrongPassword } from "@/lib/password";
import { DoorAlert } from "./door-alert";
import { DOOR_BUTTON, DOOR_INPUT, DOOR_TITLE } from "./door-styles";
import { PasswordInput } from "./password-input";
import { PasswordRules } from "./password-rules";

export function NewPassword({ token }: { token: string }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isDone, setIsDone] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!isStrongPassword(password)) {
      setError(describeAuthError("PASSWORD_TOO_WEAK", 400));
      return;
    }
    setIsPending(true);
    setError(null);
    const { error: failure } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setIsPending(false);
    if (failure) setError(describeAuthError(failure.code, failure.status));
    else setIsDone(true);
  }

  if (isDone) {
    return (
      <div className="arrive text-center">
        <h1 className={DOOR_TITLE}>Your password is changed</h1>
        <p className="mt-4 mb-8 text-[15px] leading-relaxed text-balance text-sheet/70">
          Every device was signed out, so sign in again with the new one.
        </p>
        <Link href="/sign-in" className={DOOR_BUTTON}>
          Sign in
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h1 className={`mb-8 ${DOOR_TITLE}`}>Pick a new password</h1>
      <form onSubmit={submit} className="grid gap-5">
        <div className="grid gap-2 text-sm">
          <label htmlFor="new-password">New password</label>
          <div>
            <PasswordInput
              id="new-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="new-password"
              className={DOOR_INPUT}
            />
            <PasswordRules password={password} />
          </div>
        </div>
        <div>
          <DoorAlert message={error} />
          <button type="submit" disabled={isPending} className={DOOR_BUTTON}>
            {isPending && <YarnIcon />}
            Save it
          </button>
        </div>
      </form>
      <p className="mt-7 text-center text-[15px] text-sheet/55">
        Link not working?{" "}
        <Link href="/reset" className="font-medium text-sheet hover:underline">
          Get a new one
        </Link>
      </p>
    </div>
  );
}
