"use client";

import { useState } from "react";
import { YarnIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "@/lib/auth-errors";
import { DoorAlert } from "./door-alert";
import { DOOR_BUTTON, DOOR_INPUT, DOOR_TITLE } from "./door-styles";

export function AskForReset({
  hasExpired,
  isSavedLocally,
}: {
  hasExpired: boolean;
  isSavedLocally: boolean;
}) {
  const [error, setError] = useState<string | null>(
    hasExpired ? describeAuthError("INVALID_TOKEN", 400) : null,
  );
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email")).trim();
    setIsPending(true);
    setError(null);
    const { error: failure } = await authClient.requestPasswordReset({
      email,
      redirectTo: "/reset",
    });
    setIsPending(false);
    if (failure) setError(describeAuthError(failure.code, failure.status));
    else setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="arrive text-center">
        <h1 className={DOOR_TITLE}>Check your email</h1>
        <p className="mt-4 text-[15px] leading-relaxed text-balance text-sheet/70">
          If <span className="break-words text-sheet">{sentTo}</span> has an
          account, a link to set a new password is on its way. It works for one
          hour.
        </p>
        {isSavedLocally && (
          <p className="mt-4 text-sm text-balance text-sheet/55">
            No email service is connected yet, so the link was saved in the
            project folder, inside .data and then outbox.
          </p>
        )}
        <p className="mt-7 text-[15px]">
          <Link href="/sign-in" className="font-medium hover:underline">
            Back to sign in
          </Link>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className={DOOR_TITLE}>Set a new password</h1>
      <p className="mt-4 mb-8 text-center text-[15px] text-sheet/70">
        Type your email and we&apos;ll send you a link.
      </p>
      <form onSubmit={submit} className="grid gap-5">
        <label className="grid gap-2 text-sm">
          Email
          <input
            name="email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            className={DOOR_INPUT}
          />
        </label>
        <div>
          <DoorAlert message={error} />
          <button type="submit" disabled={isPending} className={DOOR_BUTTON}>
            {isPending && <YarnIcon />}
            Send the link
          </button>
        </div>
      </form>
      <p className="mt-7 text-center text-[15px] text-sheet/55">
        Remembered it?{" "}
        <Link
          href="/sign-in"
          className="font-medium text-sheet hover:underline"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
