"use client";

import { Eye, EyeOff, LoaderCircle } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Field, fieldStyle, FormError } from "@/components/common/field";
import { offsetButton } from "@/components/common/offset-button";
import { authClient } from "@/lib/auth-client";
import { cn } from "@/lib/utils";
import { keepVisitorIdeas } from "@/server/account";

type Mode = "sign-in" | "create";

const TEXT = {
  "sign-in": { title: "Sign in", button: "Sign in" },
  create: { title: "Create an account", button: "Create account" },
};

function friendlyError(code: string | undefined, status: number): string {
  if (status === 429) return "Too many tries. Wait a minute and try again.";
  switch (code) {
    case "INVALID_EMAIL_OR_PASSWORD":
      return "That email and password don't match.";
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return "You already have an account with this email. Sign in instead.";
    case "PASSWORD_TOO_SHORT":
      return "Use at least 10 characters for the password.";
    case "INVALID_EMAIL":
      return "That email doesn't look right.";
    default:
      return "That didn't work. Please try again.";
  }
}

export function SignInForm({
  nextPath,
  hasGithub,
}: {
  nextPath: string;
  hasGithub: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("sign-in");
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const isNew = mode === "create";

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email")).trim();
    const password = String(form.get("password"));

    setIsPending(true);
    setError(null);
    const { error: failure } = isNew
      ? await authClient.signUp.email({
          email,
          password,
          name: email.split("@")[0] ?? email,
        })
      : await authClient.signIn.email({ email, password });

    if (failure) {
      setError(friendlyError(failure.code, failure.status));
      setIsPending(false);
      return;
    }
    await keepVisitorIdeas();
    router.push(nextPath);
    router.refresh();
  }

  return (
    <div>
      <h1 className="font-poster text-5xl leading-[1.02] font-semibold tracking-[-0.03em]">
        {TEXT[mode].title}
      </h1>
      <p className="mt-2 text-graphite">
        {isNew ? "Already have one?" : "New here?"}{" "}
        <button
          type="button"
          onClick={() => {
            setMode(isNew ? "sign-in" : "create");
            setError(null);
          }}
          className="font-medium text-ink underline underline-offset-4"
        >
          {isNew ? "Sign in" : "Create an account"}
        </button>
      </p>

      <form onSubmit={submit} className="mt-8 grid gap-5">
        <Field
          label="Email"
          name="email"
          type="email"
          required
          autoComplete="email"
        />
        <div className="grid gap-2">
          <label htmlFor="password" className="text-sm">
            Password
          </label>
          <div className="relative">
            <input
              id="password"
              name="password"
              type={isVisible ? "text" : "password"}
              required
              minLength={isNew ? 10 : undefined}
              autoComplete={isNew ? "new-password" : "current-password"}
              aria-describedby={isNew ? "password-help" : undefined}
              className={cn(fieldStyle, "h-12 pr-13")}
            />
            <button
              type="button"
              onClick={() => setIsVisible(!isVisible)}
              aria-label={isVisible ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-0 grid w-12 place-items-center text-pencil hover:text-ink"
            >
              {isVisible ? (
                <EyeOff className="size-5" />
              ) : (
                <Eye className="size-5" />
              )}
            </button>
          </div>
          {isNew && (
            <p id="password-help" className="text-sm text-pencil">
              At least 10 characters
            </p>
          )}
        </div>
        {error && <FormError>{error}</FormError>}
        <button
          type="submit"
          disabled={isPending}
          className={offsetButton({ tone: "dark", className: "h-12" })}
        >
          {isPending && <LoaderCircle className="size-4 animate-spin" />}
          {TEXT[mode].button}
        </button>
      </form>

      {hasGithub && (
        <button
          type="button"
          onClick={() =>
            authClient.signIn.social({
              provider: "github",
              callbackURL: nextPath,
            })
          }
          className={offsetButton({ className: "mt-4 h-12 w-full" })}
        >
          Continue with GitHub
        </button>
      )}
    </div>
  );
}
