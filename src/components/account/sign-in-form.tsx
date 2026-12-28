"use client";

import { useState } from "react";
import { Expand } from "@/components/common/expand";
import { YarnIcon } from "@/components/common/icons";
import { useVisit } from "@/components/common/page-cat";
import { authClient } from "@/lib/auth-client";
import { describeAuthError } from "@/lib/auth-errors";
import { isStrongPassword } from "@/lib/password";
import { useOpen } from "@/lib/use-open";
import { keepVisitorIdeas } from "@/server/account";
import { PasswordInput } from "./password-input";
import { PasswordRules } from "./password-rules";

const INPUT =
  "h-11 w-full rounded-lg border border-sheet/16 bg-sheet/5 px-3.5 text-[15px] transition-colors smooth outline-none placeholder:text-sheet/30 focus:border-eye";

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
      setError(describeAuthError(failure.code, failure.status));
      setIsPending(false);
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
      <h1 className="mb-8 text-center font-poster text-[28px] leading-tight font-medium">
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
            className={INPUT}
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
              className={INPUT}
            />
            <Expand open={isNew}>
              <PasswordRules password={password} />
            </Expand>
          </div>
        </div>
        <div>
          <Expand open={error !== null}>
            <p
              role="alert"
              className="mb-5 rounded-lg border border-claw bg-claw/20 px-3.5 py-3 text-sm"
            >
              {error}
            </p>
          </Expand>
          <button
            type="submit"
            disabled={isPending}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-eye text-sm font-medium text-ink transition smooth hover:bg-eye/85 active:scale-[0.98] disabled:opacity-60"
          >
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
