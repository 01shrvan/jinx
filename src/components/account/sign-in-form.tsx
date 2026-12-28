"use client";

import { useState } from "react";
import { Expand } from "@/components/common/expand";
import { YarnIcon } from "@/components/common/icons";
import { Link } from "@/components/common/link";
import { useVisit } from "@/components/common/page-cat";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "@/lib/auth-errors";
import { CONFIRM_LINK } from "@/lib/next-path";
import { isStrongPassword } from "@/lib/password";
import { useOpen } from "@/lib/use-open";
import { keepVisitorIdeas } from "@/server/account";
import { DoorAlert } from "./door-alert";
import { DOOR_BUTTON, DOOR_INPUT, DOOR_TITLE } from "./door-styles";
import { PasswordInput } from "./password-input";
import { PasswordRules } from "./password-rules";

export function SignInForm({
  nextPath,
  notice = null,
  children,
}: {
  nextPath: string;
  notice?: string | null;
  children?: React.ReactNode;
}) {
  const visit = useVisit();
  const [isNew, setIsNew] = useOpen("new");
  const [error, setError] = useState<string | null>(notice);
  const [isWrong, setIsWrong] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [password, setPassword] = useState("");

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();

    if (isNew && !isStrongPassword(password)) {
      setError(describeAuthError("PASSWORD_TOO_WEAK", 400));
      return;
    }
    setIsPending(true);
    setError(null);
    const callbackURL = `/welcome?next=${encodeURIComponent(nextPath)}`;
    const name = email.split("@")[0] ?? email;
    const { data, error: failure } = isNew
      ? await authClient.signUp.email({ email, password, name, callbackURL })
      : await authClient.signIn.email({ email, password });

    if (failure) {
      setIsWrong(failure.code === "INVALID_EMAIL_OR_PASSWORD");
      setError(describeAuthError(failure.code, failure.status));
      setIsPending(false);
      return;
    }
    if (nextPath.startsWith(CONFIRM_LINK)) {
      window.location.assign(nextPath);
      return;
    }
    if (!data.user.emailVerified) {
      const query = new URLSearchParams({ next: nextPath });
      if (isNew) query.set("sent", "true");
      visit(`/confirm?${query}`, true);
      return;
    }
    await keepVisitorIdeas();
    visit(nextPath, true);
  }

  return (
    <div>
      <h1 className={`mb-8 ${DOOR_TITLE}`}>
        {isNew ? "Create an account" : "Sign in to Jinx"}
      </h1>
      {children}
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
        <div className="grid gap-2 text-sm">
          <label htmlFor="password">Password</label>
          <div>
            <PasswordInput
              id="password"
              name="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete={isNew ? "new-password" : "current-password"}
              className={DOOR_INPUT}
            />
            <Expand open={isNew}>
              <PasswordRules password={password} />
            </Expand>
          </div>
        </div>
        <div>
          <DoorAlert message={error}>
            {isWrong && !isNew && (
              <Link href="/reset" className="ml-1 font-medium underline">
                Set a new password
              </Link>
            )}
          </DoorAlert>
          <button type="submit" disabled={isPending} className={DOOR_BUTTON}>
            {isPending && <YarnIcon />}
            {isNew ? "Create account" : "Sign in"}
          </button>
        </div>
      </form>
      <p className="mt-7 text-center text-[15px] text-sheet/55">
        {isNew ? "Already have one?" : "New here?"}{" "}
        <button
          type="button"
          onClick={() => {
            void setIsNew(!isNew);
            setError(null);
          }}
          className="font-medium text-sheet hover:underline"
        >
          {isNew ? "Sign in" : "Create an account"}
        </button>
      </p>
    </div>
  );
}
