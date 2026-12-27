"use client";

import { useActionState } from "react";
import { Field, fieldStyle, FormError } from "@/components/common/field";
import { YarnIcon } from "@/components/common/icons";
import { offsetButton } from "@/components/common/offset-button";
import { useOpen } from "@/lib/use-open";
import { cn } from "@/lib/utils";
import { askForRemoval } from "@/server/actions";

export function RemovalForm() {
  const [result, submit, isPending] = useActionState(askForRemoval, {});
  const [isSent] = useOpen("sent");

  if (isSent) {
    return (
      <p
        role="status"
        className="arrive font-poster text-2xl leading-snug font-medium"
      >
        We have your request. We&apos;ll reply to your email.
      </p>
    );
  }

  return (
    <form action={submit} className="grid gap-5">
      <Field
        label="Your site"
        name="host"
        required
        defaultValue={result.typed?.host}
        placeholder="example.com"
      />
      <Field
        label="Your email at that site"
        name="email"
        type="email"
        required
        autoComplete="email"
        defaultValue={result.typed?.email}
      />
      <label className="grid gap-2">
        <span className="text-sm">What should we remove?</span>
        <textarea
          name="message"
          required
          rows={5}
          maxLength={1000}
          defaultValue={result.typed?.message}
          className={cn(fieldStyle, "py-3")}
        />
      </label>
      {result.error && <FormError>{result.error}</FormError>}
      <button
        type="submit"
        disabled={isPending}
        className={offsetButton({
          tone: "dark",
          className: "h-12 justify-self-start px-6",
        })}
      >
        {isPending && <YarnIcon />}
        Send request
      </button>
    </form>
  );
}
