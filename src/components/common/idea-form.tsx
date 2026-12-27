"use client";

import { ArrowRight, LoaderCircle } from "lucide-react";
import { useActionState, useId } from "react";
import { cn } from "@/lib/utils";
import { startCheck } from "@/server/actions";

const EXAMPLE = "an app that splits bills";

export function IdeaForm({
  id,
  className,
}: {
  id?: string;
  className?: string;
}) {
  const [result, submit, isPending] = useActionState(startCheck, {});
  const inputId = useId();
  const noteId = useId();

  return (
    <form id={id} action={submit} className={cn("w-full text-ink", className)}>
      <div className="flex items-stretch border-2 border-ink bg-sheet shadow-[-5px_5px_0_0_var(--ink)] focus-within:bg-cream">
        <label
          htmlFor={inputId}
          className="flex shrink-0 items-center pl-5 text-pencil max-sm:hidden"
        >
          I want to build
        </label>
        <input
          id={inputId}
          name="idea"
          type="text"
          maxLength={400}
          autoComplete="off"
          defaultValue={result.typed?.idea}
          placeholder={EXAMPLE}
          aria-label="I want to build"
          aria-describedby={noteId}
          className="h-16 min-w-0 flex-1 bg-transparent px-4 text-base outline-none placeholder:text-pencil/70 sm:pl-2 sm:text-lg"
        />
        <button
          type="submit"
          disabled={isPending}
          className="flex shrink-0 items-center gap-2 bg-ink px-4 font-medium text-sheet transition-colors hover:bg-graphite disabled:opacity-70 sm:px-7"
        >
          Check it
          {isPending ? (
            <LoaderCircle className="size-5 animate-spin" />
          ) : (
            <ArrowRight className="size-5 max-sm:hidden" />
          )}
        </button>
      </div>
      <p
        id={noteId}
        role={result.error ? "alert" : undefined}
        className={cn(
          "mt-5 text-center text-[15px]",
          result.error &&
            "mx-auto w-fit border-2 border-ink bg-claw-pale px-3 py-1.5",
        )}
      >
        {result.error ??
          "Takes about a minute and a half. You only need an account to save it."}
      </p>
    </form>
  );
}
